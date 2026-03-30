import { Component, OnInit, OnDestroy } from '@angular/core';
import { RiskRegisterService } from '../../core/services/risk-register.service';
import { RiskRegisterEntry } from '../../core/models/risk-register.model';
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

  constructor(private riskRegisterService: RiskRegisterService) {}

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
      console.log('Entries:', data);
      this.entries = data.content;
      this.totalElements = data.totalElements;
      this.loading = false;
    },
    error: (err) => {
      console.error('Error:', err);
      this.error = 'Erreur chargement registre.';
      this.loading = false;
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