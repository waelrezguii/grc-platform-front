import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ReportService } from '../../core/services/report.service';
import { ReportPdfService } from '../../core/services/report-pdf.service';
import { Report, ReportRequestDTO, ReportStatus, ReportType } from '../../core/models/report.model';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss'],
})
export class ReportsComponent implements OnInit, OnDestroy {

  reports: Report[] = [];
  loading = false;
  totalElements = 0;
  totalPages = 0;
  currentPage = 0;
  pageSize = 20;

  // Filters
  filterType: ReportType | '' = '';
  filterStatus: ReportStatus | '' = '';

  // Generate modal
  showGenerateModal = false;
  generateForm!: FormGroup;
  generating = false;

  // Delete modal
  showDeleteModal = false;
  deleteTargetId: string | null = null;
  deleteLoading = false;

  // Detail modal
  showDetailModal = false;
  selectedReport: Report | null = null;

  // Polling for GENERATING reports
  private pollTimer: any;

  // Toast
  toastMessage = '';
  toastType: 'success' | 'danger' = 'success';
  showToastFlag = false;
  private toastTimer: any;

  readonly reportTypes: ReportType[] = [
    'ASSESSMENT_SUMMARY',
    'RISK_MATRIX',
    'TREATMENT_STATUS',
    'CONTROL_EFFECTIVENESS',
    'VULNERABILITY_SUMMARY',
    'EXECUTIVE_SUMMARY',
  ];

  readonly reportStatuses: ReportStatus[] = ['GENERATING', 'READY', 'FAILED'];

  constructor(private reportService: ReportService, private pdfService: ReportPdfService, private fb: FormBuilder) {}

  ngOnInit(): void {
    this.buildForm();
    this.load();
  }

  ngOnDestroy(): void {
    this.clearPoll();
    if (this.toastTimer) clearTimeout(this.toastTimer);
  }

  private buildForm(): void {
    this.generateForm = this.fb.group({
      type: [''],
      assessmentId: [''],
      organisationId: [''],
      title: [''],
    });
  }

  load(): void {
    this.loading = true;
    this.reportService.findAll({
      type: this.filterType || undefined,
      status: this.filterStatus || undefined,
      page: this.currentPage,
      size: this.pageSize,
    }).subscribe({
      next: (page) => {
        this.reports = page.content;
        this.totalElements = page.totalElements;
        this.totalPages = page.totalPages;
        this.loading = false;
        this.schedulePollIfNeeded();
      },
      error: () => {
        this.toast('Failed to load reports.', 'danger');
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    this.currentPage = 0;
    this.load();
  }

  clearFilters(): void {
    this.filterType = '';
    this.filterStatus = '';
    this.currentPage = 0;
    this.load();
  }

  // ── Generate ──────────────────────────────────────────────────────────────
  openGenerateModal(): void {
    this.generateForm.reset({ type: '', assessmentId: '', organisationId: '', title: '' });
    this.showGenerateModal = true;
  }

  closeGenerateModal(): void {
    this.showGenerateModal = false;
    this.generating = false;
  }

  submitGenerate(): void {
    const v = this.generateForm.value;
    if (!v.type) { this.toast('Please select a report type.', 'danger'); return; }

    const req: ReportRequestDTO = { type: v.type };
    if (v.assessmentId?.trim())   req.assessmentId   = v.assessmentId.trim();
    if (v.organisationId?.trim()) req.organisationId = v.organisationId.trim();
    if (v.title?.trim())          req.title          = v.title.trim();

    this.generating = true;
    this.reportService.generate(req).subscribe({
      next: (report) => {
        this.reports.unshift(report);
        this.totalElements++;
        this.closeGenerateModal();
        this.toast('Report generation started.', 'success');
        this.schedulePollIfNeeded();
      },
      error: () => {
        this.toast('Failed to generate report.', 'danger');
        this.generating = false;
      }
    });
  }

  // ── Regenerate ────────────────────────────────────────────────────────────
  regenerate(report: Report): void {
    report.status = 'GENERATING';
    this.reportService.regenerate(report.id).subscribe({
      next: (updated) => {
        const idx = this.reports.findIndex(r => r.id === report.id);
        if (idx !== -1) this.reports[idx] = updated;
        this.toast('Regeneration started.', 'success');
        this.schedulePollIfNeeded();
      },
      error: () => {
        report.status = 'FAILED';
        this.toast('Failed to regenerate report.', 'danger');
      }
    });
  }

  // ── Delete ────────────────────────────────────────────────────────────────
  confirmDelete(id: string): void {
    this.deleteTargetId = id;
    this.showDeleteModal = true;
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
    this.deleteTargetId = null;
  }

  doDelete(): void {
    if (!this.deleteTargetId) return;
    this.deleteLoading = true;
    this.reportService.delete(this.deleteTargetId).subscribe({
      next: () => {
        this.reports = this.reports.filter(r => r.id !== this.deleteTargetId);
        this.totalElements--;
        this.showDeleteModal = false;
        this.deleteTargetId = null;
        this.deleteLoading = false;
        this.toast('Report deleted.', 'success');
      },
      error: () => {
        this.toast('Failed to delete report.', 'danger');
        this.deleteLoading = false;
      }
    });
  }

  // ── Detail modal ──────────────────────────────────────────────────────────
  openDetail(report: Report): void {
    this.selectedReport = report;
    this.showDetailModal = true;
  }

  closeDetail(): void {
    this.showDetailModal = false;
    this.selectedReport = null;
  }

  // ── PDF download ──────────────────────────────────────────────────────────
  downloadPdf(report: Report): void {
    this.pdfService.generatePdf(report).catch(() => {
      this.toast('Failed to generate PDF.', 'danger');
    });
  }

  getPdfUrl(report: Report): string | null {
    // With client-side PDF generation, any READY report can be downloaded
    return report.status === 'READY' ? 'ready' : null;
  }

  // ── Polling ───────────────────────────────────────────────────────────────
  private schedulePollIfNeeded(): void {
    this.clearPoll();
    const hasGenerating = this.reports.some(r => r.status === 'GENERATING');
    if (!hasGenerating) return;
    this.pollTimer = setInterval(() => this.pollGenerating(), 4000);
  }

  private pollGenerating(): void {
    const generatingIds = this.reports
      .filter(r => r.status === 'GENERATING')
      .map(r => r.id);

    if (generatingIds.length === 0) { this.clearPoll(); return; }

    generatingIds.forEach(id => {
      this.reportService.findById(id).subscribe({
        next: (updated) => {
          const idx = this.reports.findIndex(r => r.id === id);
          if (idx !== -1) this.reports[idx] = updated;
          if (!this.reports.some(r => r.status === 'GENERATING')) {
            this.clearPoll();
          }
        },
        error: () => {}
      });
    });
  }

  private clearPoll(): void {
    if (this.pollTimer) { clearInterval(this.pollTimer); this.pollTimer = null; }
  }

  // ── Pagination ────────────────────────────────────────────────────────────
  goToPage(p: number): void {
    if (p < 0 || p >= this.totalPages) return;
    this.currentPage = p;
    this.load();
  }

  getPages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i);
  }

  // ── Helpers ───────────────────────────────────────────────────────────────
  getTypeLabel(type: ReportType): string {
    const map: Record<ReportType, string> = {
      ASSESSMENT_SUMMARY:    'Assessment Summary',
      RISK_MATRIX:           'Risk Matrix',
      TREATMENT_STATUS:      'Treatment Status',
      CONTROL_EFFECTIVENESS: 'Control Effectiveness',
      VULNERABILITY_SUMMARY: 'Vulnerability Summary',
      EXECUTIVE_SUMMARY:     'Executive Summary',
    };
    return map[type] ?? type;
  }

  getTypeIcon(type: ReportType): string {
    const map: Record<ReportType, string> = {
      ASSESSMENT_SUMMARY:    'bi-clipboard-data',
      RISK_MATRIX:           'bi-grid-3x3',
      TREATMENT_STATUS:      'bi-bandaid',
      CONTROL_EFFECTIVENESS: 'bi-shield-check',
      VULNERABILITY_SUMMARY: 'bi-bug',
      EXECUTIVE_SUMMARY:     'bi-graph-up-arrow',
    };
    return map[type] ?? 'bi-file-earmark-bar-graph';
  }

  getTypeColor(type: ReportType): string {
    const map: Record<ReportType, string> = {
      ASSESSMENT_SUMMARY:    '#3b82f6',
      RISK_MATRIX:           '#ef4444',
      TREATMENT_STATUS:      '#009688',
      CONTROL_EFFECTIVENESS: '#10b981',
      VULNERABILITY_SUMMARY: '#f97316',
      EXECUTIVE_SUMMARY:     '#8b5cf6',
    };
    return map[type] ?? '#64748b';
  }

  formatDate(d: string): string {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }

  getTypeDescription(type: ReportType): string {
    const map: Record<ReportType, string> = {
      ASSESSMENT_SUMMARY:    'Full assessment with all scenarios, scores, and treatment plans.',
      RISK_MATRIX:           'All scenarios plotted by likelihood vs impact.',
      TREATMENT_STATUS:      'Status of all treatment plans and their actions.',
      CONTROL_EFFECTIVENESS: 'All controls with effectiveness scores and review history.',
      VULNERABILITY_SUMMARY: 'All vulnerabilities grouped by criticality level.',
      EXECUTIVE_SUMMARY:     'High-level KPIs and metrics for management.',
    };
    return map[type] ?? '';
  }

  private toast(message: string, type: 'success' | 'danger'): void {
    this.toastMessage = message;
    this.toastType = type;
    this.showToastFlag = true;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.showToastFlag = false, 3500);
  }
}