import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../core/services/auth.service';
import { DashboardService } from '../../core/services/dashboard.service';
import { RiskSummary } from '../../core/models/dashboard.model';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

// Pre-computed matrix row type — built once, never recalculated
interface MatrixRow {
  likelihood: number;
  cells: { key: string; score: number; items: any[]; bg: string; border: string; scoreColor: string }[];
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy, AfterViewInit {
  loading = false;
  riskSummary: RiskSummary | null = null;
  error = '';

  categoryChart: Chart | null = null;
  statusChart: Chart | null = null;
  trendChart: Chart | null = null;
  chartsInitialized = false;

  // ── Pre-computed matrix (set once after data loads, never in template) ────
  matrixRows: MatrixRow[] = [];

  // ── Color maps ────────────────────────────────────────────────────────────
  readonly riskLevelColors: Record<string, string> = {
    CRITICAL: '#ef4444',
    HIGH:     '#f97316',
    MEDIUM:   '#f59e0b',
    LOW:      '#22c55e',
    UNKNOWN:  '#64748b',
  };

  readonly statusColorMap: Record<string, string> = {
    OPEN:        '#ef4444',
    VALIDATED:   '#009688',
    IN_PROGRESS: '#f59e0b',
    MITIGATED:   '#22c55e',
    ACCEPTED:    '#3b82f6',
    CLOSED:      '#64748b',
    TRANSFERRED: '#8b5cf6',
  };

  readonly strategyColorMap: Record<string, string> = {
    REDUCE:    '#009688',
    ACCEPT:    '#3b82f6',
    TRANSFER:  '#8b5cf6',
    AVOID:     '#ef4444',
    MITIGATE:  '#22c55e',
  };

  constructor(
    private dashboardService: DashboardService,
    public authService: AuthService,
    private router: Router,
    private translate: TranslateService
  ) {}

  ngOnInit(): void { this.loadData(); }

  ngAfterViewInit(): void {
    if (this.riskSummary && !this.chartsInitialized) {
      setTimeout(() => this.initCharts(), 300);
    }
  }

  ngOnDestroy(): void { this.destroyCharts(); }

  // ── Load ──────────────────────────────────────────────────────────────────
  loadData(): void {
    this.loading = true;
    this.error = '';
    this.dashboardService.getSummary().subscribe({
      next: (summary) => {
        this.riskSummary = summary;
        this.loading = false;
        this.buildMatrix();           // runs once
        setTimeout(() => this.initCharts(), 300);
      },
      error: () => {
        this.error = 'Failed to load dashboard data.';
        this.loading = false;
      }
    });
  }

  // ── Matrix — computed once, stored as a plain array ───────────────────────
  private buildMatrix(): void {
    const riskMatrix = (this.riskSummary as any)?.riskMatrix ?? {};
    const rows: MatrixRow[] = [];

    for (let l = 4; l >= 1; l--) {
      const cells = [1, 2, 3, 4].map(i => {
        const key = `${l}x${i}`;
        const score = l * i;
        const items: any[] = riskMatrix[key] ?? [];
        return {
          key,
          score,
          items,
          bg:         this.scoreBg(score),
          border:     this.scoreBorder(score),
          scoreColor: this.scoreColor(score),
        };
      });
      rows.push({ likelihood: l, cells });
    }

    this.matrixRows = rows;
  }

  private scoreBg(score: number): string {
    if (score >= 12) return 'rgba(239,68,68,0.22)';
    if (score >= 8)  return 'rgba(249,115,22,0.2)';
    if (score >= 4)  return 'rgba(245,158,11,0.18)';
    return 'rgba(34,197,94,0.13)';
  }

  private scoreBorder(score: number): string {
    if (score >= 12) return 'rgba(239,68,68,0.45)';
    if (score >= 8)  return 'rgba(249,115,22,0.4)';
    if (score >= 4)  return 'rgba(245,158,11,0.38)';
    return 'rgba(34,197,94,0.32)';
  }

  private scoreColor(score: number): string {
    if (score >= 12) return '#ef4444';
    if (score >= 8)  return '#f97316';
    if (score >= 4)  return '#f59e0b';
    return '#22c55e';
  }

  // ── Charts ────────────────────────────────────────────────────────────────
  destroyCharts(): void {
    [this.categoryChart, this.statusChart, this.trendChart].forEach(c => c?.destroy());
    this.categoryChart = this.statusChart = this.trendChart = null;
    this.chartsInitialized = false;
  }

  initCharts(): void {
    if (!this.riskSummary) return;
    this.destroyCharts();
    try {
      this.setupCategoryChart();
      this.setupStatusChart();
      this.setupTrendChart();
      this.chartsInitialized = true;
    } catch (e) {
      console.error('Chart init error', e);
    }
  }

  private tooltipDefaults() {
    return {
      backgroundColor: 'rgba(15,20,30,0.95)',
      titleColor: '#e2e8f0',
      bodyColor: '#94a3b8',
      borderColor: 'rgba(0,150,136,0.4)',
      borderWidth: 1,
      padding: 12,
      boxPadding: 5,
    };
  }

  setupCategoryChart(): void {
    const ctx = document.getElementById('categoryChart') as HTMLCanvasElement;
    if (!ctx) return;
    const entries = Object.entries(this.riskSummary!.byRawRiskLevel ?? {});
    const labels = entries.map(([k]) => k);
    const data   = entries.map(([, v]) => v as number);
    const colors = labels.map(l => this.riskLevelColors[l] ?? '#64748b');

    this.categoryChart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels,
        datasets: [{ data, backgroundColor: colors, borderColor: 'rgba(15,20,30,0.8)', borderWidth: 2, hoverOffset: 10 }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            ...this.tooltipDefaults(),
            callbacks: {
              label: (ctx) => {
                const total = (ctx.dataset.data as number[]).reduce((a, b) => a + b, 0);
                const pct = total ? Math.round((ctx.raw as number) / total * 100) : 0;
                return ` ${ctx.label}: ${ctx.raw} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }

  setupStatusChart(): void {
    const ctx = document.getElementById('statusChart') as HTMLCanvasElement;
    if (!ctx) return;
    const entries = Object.entries(this.riskSummary!.byScenarioStatus ?? {});
    const labels = entries.map(([k]) => k);
    const data   = entries.map(([, v]) => v as number);
    const colors = labels.map(l => this.statusColorMap[l] ?? '#64748b');

    this.statusChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{ data, backgroundColor: colors, borderColor: 'rgba(15,20,30,0.8)', borderWidth: 2, hoverOffset: 8, spacing: 2 }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: { display: false },
          tooltip: {
            ...this.tooltipDefaults(),
            callbacks: {
              label: (ctx) => {
                const total = (ctx.dataset.data as number[]).reduce((a, b) => a + b, 0);
                const pct = total ? Math.round((ctx.raw as number) / total * 100) : 0;
                return ` ${ctx.label}: ${ctx.raw} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }

  setupTrendChart(): void {
    const ctx = document.getElementById('trendChart') as HTMLCanvasElement;
    if (!ctx) return;
    const entries = Object.entries(this.riskSummary!.byTreatmentStrategy ?? {});
    const labels = entries.map(([k]) => k);
    const data   = entries.map(([, v]) => v as number);
    const colors = labels.map(l => this.strategyColorMap[l] ?? '#009688');

    this.trendChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Scénarios',
          data,
          backgroundColor: colors.map(c => c + 'bb'),
          borderColor: colors,
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { ...this.tooltipDefaults() }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#94a3b8', font: { size: 11 } },
            border: { color: 'rgba(255,255,255,0.08)' }
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(0,150,136,0.08)' },
            ticks: { color: '#94a3b8', font: { size: 11 }, precision: 0 },
            border: { color: 'rgba(255,255,255,0.08)' }
          }
        }
      }
    });
  }

  // ── Color helpers (called from template — return cached map values only) ──
  getCategoryColor(level: string): string  { return this.riskLevelColors[level]  ?? '#64748b'; }
  getStatusColor(status: string): string   { return this.statusColorMap[status]   ?? '#64748b'; }
  getRiskLevelColor(level: string): string { return this.riskLevelColors[level]   ?? '#64748b'; }
  getRiskLevelBg(level: string): string    { return (this.riskLevelColors[level]  ?? '#64748b') + '22'; }
  getStatusBg(status: string): string      { return (this.statusColorMap[status]  ?? '#64748b') + '22'; }

  formatDate(d: string): string {
    if (!d) return '';
    return new Date(d).toLocaleDateString();
  }
}