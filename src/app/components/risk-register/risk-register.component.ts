import { Component, OnInit, OnDestroy } from '@angular/core';
import { RiskRegisterService } from '../../core/services/risk-register.service';
import { TreatmentPlanService } from '../../core/services/treatment-plan.service';
import { RiskRegisterEntry } from '../../core/models/risk-register.model';
import { TreatmentPlan } from '../../core/models/treatment-plan.model';
import { RiskSummary, HeatmapCell } from '../../core/models/dashboard.model';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-risk-register',
  templateUrl: './risk-register.component.html',
  styleUrls: ['./risk-register.component.scss']
})
export class RiskRegisterComponent implements OnInit, OnDestroy {

  entries: RiskRegisterEntry[] = [];
  summary: RiskSummary | null = null;
  heatmapGrid: HeatmapCell[][] = [];

  loading = false;
  error = '';
  activeTab = 'list'; // 'list' | 'heatmap' | 'summary'

  totalElements = 0;
  currentPage = 0;
  pageSize = 20;

  heatmapChart: any = null;
  private plansMap: Map<string, TreatmentPlan> = new Map();

  constructor(
    private riskRegisterService: RiskRegisterService,
    private treatmentPlanService: TreatmentPlanService
  ) {}

  ngOnInit(): void {
    this.loadAll();
  }

  ngOnDestroy(): void {
    if (this.heatmapChart) {
      this.heatmapChart.destroy();
    }
  }

  loadAll(): void {
    this.loading = true;
    this.loadEntries();
    this.loadSummary();
    this.loadHeatmap();
  }

  loadEntries(): void {
    this.riskRegisterService.getAll(this.currentPage, this.pageSize).subscribe({
      next: (data) => {
        this.entries = data.content;
        this.totalElements = data.totalElements;
        this.loading = false;
        this.enrichWithTargetRiskScore();
      },
      error: () => {
        this.error = 'Erreur chargement registre.';
        this.loading = false;
      }
    });
  }

  private enrichWithTargetRiskScore(): void {
    this.treatmentPlanService.getAll(0, 200).subscribe({
      next: (data) => {
        data.content.forEach(plan => this.plansMap.set(plan.scenarioId, plan));
        this.entries = this.entries.map(entry => ({
          ...entry,
          targetRiskScore: this.plansMap.get(entry.scenarioId)?.targetRiskScore ?? entry.targetRiskScore
        }));
      }
    });
  }

  loadSummary(): void {
    this.riskRegisterService.getSummary().subscribe({
      next: (data) => this.summary = data,
      error: () => {}
    });
  }

  loadHeatmap(): void {
    this.riskRegisterService.getHeatmap().subscribe({
      next: (data) => {
        this.buildHeatmapGrid(data.cells);
      },
      error: () => {}
    });
  }

  buildHeatmapGrid(cells: HeatmapCell[]): void {
    this.heatmapGrid = [];
    for (let l = 5; l >= 1; l--) {
      const row: HeatmapCell[] = [];
      for (let i = 1; i <= 5; i++) {
        const cell = cells.find(c => c.likelihood === l && c.impact === i);
        if (cell) row.push(cell);
      }
      this.heatmapGrid.push(row);
    }
  }

  setTab(tab: string): void {
    this.activeTab = tab;
  }

  getCellColor(level: string): string {
    switch (level) {
      case 'CRITICAL': return '#dc3545';
      case 'HIGH':     return '#fd7e14';
      case 'MEDIUM':   return '#ffc107';
      case 'LOW':      return '#01b8aa';
      default:         return '#5f6b6d';
    }
  }

  getCellTextColor(level: string): string {
    return level === 'MEDIUM' || level === 'LOW' ? '#000' : '#fff';
  }

  getRiskLevelClass(level: string): string {
    switch (level) {
      case 'CRITICAL': return 'badge-critical';
      case 'HIGH':     return 'badge-high';
      case 'MEDIUM':   return 'badge-medium';
      case 'LOW':      return 'badge-low';
      default:         return 'badge-default';
    }
  }

  getTargetRiskScoreClass(score: number | undefined): string {
    switch (score) {
      case 1: return 'badge-low';
      case 2: return 'badge-medium';
      case 3: return 'badge-high';
      case 4: return 'badge-critical';
      case 5: return 'badge-critical';
      default: return 'badge-default';
    }
  }

  getTargetRiskScoreLabel(score: number | undefined): string {
    switch (score) {
      case 1: return 'Mineur';
      case 2: return 'Notable';
      case 3: return 'Fort';
      case 4: return 'Très fort';
      case 5: return 'Critique';
      default: return '—';
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'OPEN':          return 'badge-open';
      case 'IN_TREATMENT':  return 'badge-progress';
      case 'TREATED':       return 'badge-resolved';
      case 'ACCEPTED':      return 'badge-accepted';
      default:              return 'badge-default';
    }
  }

  getRiskLevelEntries(): { key: string; value: number }[] {
    if (!this.summary?.byRawRiskLevel) return [];
    return Object.entries(this.summary.byRawRiskLevel)
      .map(([key, value]) => ({ key, value: value as number }));
  }

  getStrategyEntries(): { key: string; value: number }[] {
    if (!this.summary?.byTreatmentStrategy) return [];
    return Object.entries(this.summary.byTreatmentStrategy)
      .map(([key, value]) => ({ key, value: value as number }));
  }
}