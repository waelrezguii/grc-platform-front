import { Injectable } from '@angular/core';
import { Report, ReportType } from '../models/report.model';

// Install: npm install jspdf
// npm install --save-dev @types/jspdf
declare const jspdf: any;

@Injectable({ providedIn: 'root' })
export class ReportPdfService {

  async generatePdf(report: Report): Promise<void> {
    const { jsPDF } = (window as any).jspdf
      ? (window as any).jspdf
      : await this.loadJsPdf();

    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const payload = report.payload ?? {};

    switch (report.type) {
      case 'RISK_MATRIX':           this.buildRiskMatrix(doc, report, payload);           break;
      case 'ASSESSMENT_SUMMARY':    this.buildAssessmentSummary(doc, report, payload);    break;
      case 'TREATMENT_STATUS':      this.buildTreatmentStatus(doc, report, payload);      break;
      case 'CONTROL_EFFECTIVENESS': this.buildControlEffectiveness(doc, report, payload); break;
      case 'VULNERABILITY_SUMMARY': this.buildVulnerabilitySummary(doc, report, payload); break;
      case 'EXECUTIVE_SUMMARY':     this.buildExecutiveSummary(doc, report, payload);     break;
    }

    const filename = `${report.title.replace(/[^a-zA-Z0-9]/g, '_')}_${this.dateStr()}.pdf`;
    doc.save(filename);
  }

  // ── Shared layout helpers ─────────────────────────────────────────────────

  private PAGE_W = 210;
  private PAGE_H = 297;
  private MARGIN = 15;
  private CONTENT_W = 210 - 30; // 180mm

  private colors = {
    dark:       [15,  20,  25]   as [number,number,number],
    green:      [0,   150, 136]  as [number,number,number],
    greenLight: [0,   188, 170]  as [number,number,number],
    red:        [239, 68,  68]   as [number,number,number],
    orange:     [249, 115, 22]   as [number,number,number],
    amber:      [245, 158, 11]   as [number,number,number],
    blue:       [59,  130, 246]  as [number,number,number],
    purple:     [139, 92,  246]  as [number,number,number],
    teal:       [16,  185, 129]  as [number,number,number],
    slate:      [71,  85,  105]  as [number,number,number],
    slateLight: [148, 163, 184]  as [number,number,number],
    white:      [255, 255, 255]  as [number,number,number],
    bgDark:     [17,  24,  39]   as [number,number,number],
    bgCard:     [30,  41,  59]   as [number,number,number],
    border:     [51,  65,  85]   as [number,number,number],
    critical:   [239, 68,  68]   as [number,number,number],
    high:       [249, 115, 22]   as [number,number,number],
    medium:     [245, 158, 11]   as [number,number,number],
    low:        [34,  197, 94]   as [number,number,number],
  };

  private drawCover(doc: any, report: Report, subtitle: string, accentColor: [number,number,number]): number {
    const M = this.MARGIN;

    // Dark background
    doc.setFillColor(...this.colors.bgDark);
    doc.rect(0, 0, this.PAGE_W, this.PAGE_H, 'F');

    // Accent top bar
    doc.setFillColor(...accentColor);
    doc.rect(0, 0, this.PAGE_W, 3, 'F');

    // Left accent stripe
    doc.setFillColor(...accentColor);
    doc.setGState(doc.GState({ opacity: 0.15 }));
    doc.rect(0, 0, 5, this.PAGE_H, 'F');
    doc.setGState(doc.GState({ opacity: 1 }));

    // GRC Cyber header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...this.colors.slateLight);
    doc.text('GRC CYBER PLATFORM', M + 6, 18);

    // Separator line
    doc.setDrawColor(...this.colors.border);
    doc.setLineWidth(0.3);
    doc.line(M, 22, this.PAGE_W - M, 22);

    // Report type badge
    doc.setFillColor(...accentColor);
    doc.setGState(doc.GState({ opacity: 0.15 }));
    doc.roundedRect(M + 6, 32, 55, 8, 2, 2, 'F');
    doc.setGState(doc.GState({ opacity: 1 }));
    doc.setTextColor(...accentColor);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text(subtitle.toUpperCase(), M + 10, 37.5);

    // Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(26);
    doc.setTextColor(...this.colors.white);
    const titleLines = doc.splitTextToSize(report.title, this.CONTENT_W - 10);
    doc.text(titleLines, M + 6, 52);

    // Divider under title
    doc.setFillColor(...accentColor);
    doc.rect(M + 6, 60, 30, 1.5, 'F');

    // Meta info
    let metaY = 68;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...this.colors.slateLight);

    const generated = report.generatedAt
      ? this.formatDate(report.generatedAt)
      : this.formatDate(report.createdAt);
    doc.text(`Generated: ${generated}`, M + 6, metaY);

    if (report.generatedBy) {
      const name = [report.generatedBy.firstName, report.generatedBy.lastName].filter(Boolean).join(' ');
      if (name) { metaY += 6; doc.text(`Prepared by: ${name}`, M + 6, metaY); }
    }

    // Footer
    doc.setDrawColor(...this.colors.border);
    doc.line(M, this.PAGE_H - 14, this.PAGE_W - M, this.PAGE_H - 14);
    doc.setFontSize(7.5);
    doc.setTextColor(...this.colors.slate);
    doc.text('CONFIDENTIAL — For internal use only', M + 6, this.PAGE_H - 8);
    doc.text(`Page 1`, this.PAGE_W - M - 10, this.PAGE_H - 8);

    return metaY + 16; // return Y after cover header
  }

  private newPage(doc: any, pageNum: number): number {
    doc.addPage();
    // Dark background
    doc.setFillColor(...this.colors.bgDark);
    doc.rect(0, 0, this.PAGE_W, this.PAGE_H, 'F');
    // Top bar
    doc.setFillColor(...this.colors.border);
    doc.rect(0, 0, this.PAGE_W, 1, 'F');
    // Page number footer
    doc.setDrawColor(...this.colors.border);
    doc.line(this.MARGIN, this.PAGE_H - 14, this.PAGE_W - this.MARGIN, this.PAGE_H - 14);
    doc.setFontSize(7.5);
    doc.setTextColor(...this.colors.slate);
    doc.text('CONFIDENTIAL — GRC Cyber Platform', this.MARGIN + 6, this.PAGE_H - 8);
    doc.text(`Page ${pageNum}`, this.PAGE_W - this.MARGIN - 10, this.PAGE_H - 8);
    return 20;
  }

  private sectionTitle(doc: any, text: string, y: number, color: [number,number,number]): number {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...color);
    doc.text(text.toUpperCase(), this.MARGIN + 6, y);
    doc.setDrawColor(...color);
    doc.setLineWidth(0.5);
    doc.line(this.MARGIN + 6, y + 2, this.PAGE_W - this.MARGIN, y + 2);
    return y + 9;
  }

  private kpiCard(doc: any, label: string, value: string, x: number, y: number, w: number, h: number, color: [number,number,number]): void {
    // Card background
    doc.setFillColor(...this.colors.bgCard);
    doc.roundedRect(x, y, w, h, 2, 2, 'F');
    // Left accent
    doc.setFillColor(...color);
    doc.roundedRect(x, y, 2.5, h, 1, 1, 'F');
    // Value
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(...color);
    doc.text(String(value), x + 8, y + h / 2 + 1);
    // Label
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...this.colors.slateLight);
    const labelLines = doc.splitTextToSize(label, w - 10);
    doc.text(labelLines, x + 8, y + h / 2 + 6);
  }

  private riskChip(doc: any, level: string, x: number, y: number): void {
    const colorMap: Record<string, [number,number,number]> = {
      CRITICAL: this.colors.critical,
      HIGH:     this.colors.high,
      MEDIUM:   this.colors.medium,
      LOW:      this.colors.low,
    };
    const c = colorMap[level] ?? this.colors.slate;
    doc.setFillColor(c[0], c[1], c[2]);
    doc.setGState(doc.GState({ opacity: 0.15 }));
    doc.roundedRect(x, y - 3.5, 18, 5, 1, 1, 'F');
    doc.setGState(doc.GState({ opacity: 1 }));
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(...c);
    doc.text(level, x + 9, y, { align: 'center' });
  }

  private tableHeader(doc: any, cols: {label: string, x: number, w: number}[], y: number): number {
    doc.setFillColor(...this.colors.bgCard);
    doc.rect(this.MARGIN + 6, y - 4, this.CONTENT_W, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(...this.colors.slateLight);
    cols.forEach(col => doc.text(col.label.toUpperCase(), col.x, y));
    doc.setDrawColor(...this.colors.border);
    doc.setLineWidth(0.2);
    doc.line(this.MARGIN + 6, y + 3, this.PAGE_W - this.MARGIN, y + 3);
    return y + 7;
  }

  private tableRow(doc: any, cols: {value: string, x: number, w: number, bold?: boolean}[], y: number, shade: boolean): number {
    if (shade) {
      doc.setFillColor(30, 41, 59);
      doc.setGState(doc.GState({ opacity: 0.4 }));
      doc.rect(this.MARGIN + 6, y - 4, this.CONTENT_W, 6.5, 'F');
      doc.setGState(doc.GState({ opacity: 1 }));
    }
    cols.forEach(col => {
      doc.setFont('helvetica', col.bold ? 'bold' : 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...this.colors.white);
      const txt = doc.splitTextToSize(String(col.value ?? '—'), col.w - 2);
      doc.text(txt, col.x, y);
    });
    return y + 7;
  }

  private checkPageBreak(doc: any, y: number, needed = 20, pageNum: number): { y: number, page: number } {
    if (y + needed > this.PAGE_H - 20) {
      pageNum++;
      y = this.newPage(doc, pageNum);
    }
    return { y, page: pageNum };
  }

  // ── RISK MATRIX ───────────────────────────────────────────────────────────

  private buildRiskMatrix(doc: any, report: Report, payload: any): void {
    let y = this.drawCover(doc, report, 'Risk Matrix', this.colors.red);
    let page = 1;

    // Summary KPIs
    y = this.sectionTitle(doc, 'Risk Overview', y + 5, this.colors.red);
    const kpiW = (this.CONTENT_W - 12) / 4;
    const kpis = [
      { label: 'Total Scenarios', value: payload.totalScenarios ?? 0, color: this.colors.slateLight },
      { label: 'Critical',        value: payload.criticalCount ?? 0,  color: this.colors.critical },
      { label: 'High',            value: payload.highCount ?? 0,      color: this.colors.high },
      { label: 'Medium / Low',    value: (payload.mediumCount ?? 0) + ' / ' + (payload.lowCount ?? 0), color: this.colors.medium },
    ];
    kpis.forEach((k, i) => {
      this.kpiCard(doc, k.label, String(k.value), this.MARGIN + 6 + i * (kpiW + 4), y, kpiW, 18, k.color);
    });
    y += 26;

    // The 4x4 Matrix grid
    y = this.sectionTitle(doc, 'Risk Heat Map (Likelihood vs Impact)', y, this.colors.red);
    const matrix = payload.matrix ?? {};
    const cellSize = 36;
    const matrixX = this.MARGIN + 20;
    const matrixY = y;
    const labels = ['1\nVery Low', '2\nLow', '3\nHigh', '4\nVery High'];

    // Impact label (top)
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(...this.colors.slateLight);
    doc.text('IMPACT →', matrixX + cellSize * 2 - 5, matrixY - 3);

    // Likelihood label (left side, rotated)
    doc.text('LIKELIHOOD →', matrixX - 18, matrixY + cellSize * 2, { angle: 90 });

    // Draw matrix cells
    for (let l = 4; l >= 1; l--) {
      for (let i = 1; i <= 4; i++) {
        const cx = matrixX + (i - 1) * cellSize;
        const cy = matrixY + (4 - l) * cellSize;
        const score = l * i;

        // Cell color by risk level
        let bg: [number,number,number];
        if (score >= 12)     bg = [100, 20, 20];
        else if (score >= 8) bg = [100, 50, 10];
        else if (score >= 4) bg = [80,  70, 10];
        else                 bg = [10,  60, 30];

        doc.setFillColor(...bg);
        doc.rect(cx, cy, cellSize - 1, cellSize - 1, 'F');

        // Score in corner
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7);
        doc.setTextColor(255, 255, 255);
        doc.text(String(score), cx + 2, cy + 5);

        // Scenarios in this cell
        const key = `${l}x${i}`;
        const cellScenarios: any[] = matrix[key] ?? [];
        let sY = cy + 10;
        cellScenarios.slice(0, 3).forEach((s: any) => {
          const name = doc.splitTextToSize(s.name ?? '', cellSize - 4);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(5);
          doc.text(name[0], cx + 2, sY);
          sY += 5;
        });
        if (cellScenarios.length > 3) {
          doc.setFontSize(5);
          doc.text(`+${cellScenarios.length - 3} more`, cx + 2, sY);
        }
      }

      // Row label (likelihood)
      const labelY = matrixY + (4 - l) * cellSize + cellSize / 2;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6);
      doc.setTextColor(...this.colors.slateLight);
      doc.text(`L${l}`, matrixX - 8, labelY);
    }

    // Column labels (impact)
    for (let i = 1; i <= 4; i++) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6);
      doc.setTextColor(...this.colors.slateLight);
      doc.text(`I${i}`, matrixX + (i - 1) * cellSize + cellSize / 2 - 2, matrixY + 4 * cellSize + 6);
    }

    y = matrixY + 4 * cellSize + 16;

    // Scenarios table
    ({ y, page } = this.checkPageBreak(doc, y, 40, page));
    y = this.sectionTitle(doc, 'All Risk Scenarios', y, this.colors.red);

    const cols = [
      { label: 'Scenario Name',     x: this.MARGIN + 8,  w: 70 },
      { label: 'Likelihood',        x: this.MARGIN + 85,  w: 22 },
      { label: 'Impact',            x: this.MARGIN + 110, w: 22 },
      { label: 'Raw Score',         x: this.MARGIN + 135, w: 22 },
      { label: 'Residual Score',    x: this.MARGIN + 155, w: 22 },
      { label: 'Risk Level',        x: this.MARGIN + 170, w: 25 },
    ];
    y = this.tableHeader(doc, cols, y);

    (payload.scenarios ?? []).forEach((s: any, idx: number) => {
      ({ y, page } = this.checkPageBreak(doc, y, 10, page));
      y = this.tableRow(doc, [
        { value: s.name,             x: this.MARGIN + 8,  w: 70, bold: true },
        { value: String(s.likelihood ?? '—'), x: this.MARGIN + 85,  w: 22 },
        { value: String(s.impact ?? '—'),     x: this.MARGIN + 110, w: 22 },
        { value: String(s.rawRiskScore ?? '—'),      x: this.MARGIN + 135, w: 22 },
        { value: String(s.residualRiskScore ?? '—'), x: this.MARGIN + 155, w: 22 },
        { value: '',                 x: this.MARGIN + 170, w: 25 },
      ], y, idx % 2 === 0);
      this.riskChip(doc, s.riskLevel, this.MARGIN + 170, y - 2);
    });
  }

  // ── ASSESSMENT SUMMARY ────────────────────────────────────────────────────

  private buildAssessmentSummary(doc: any, report: Report, payload: any): void {
    let y = this.drawCover(doc, report, 'Assessment Summary', this.colors.blue);
    let page = 1;

    // Assessment info card
    y = this.sectionTitle(doc, 'Assessment Information', y + 5, this.colors.blue);

    const infoRows = [
      ['Title',             payload.title ?? '—'],
      ['Status',            payload.status ?? '—'],
      ['Start Date',        this.formatDate(payload.startDate)],
      ['End Date',          this.formatDate(payload.endDate)],
      ['Overall Risk Score',     String(payload.overallRiskScore ?? '—')],
      ['Residual Risk Score',    String(payload.overallResidualScore ?? '—')],
      ['Treatment Strategy',     payload.treatmentStrategy ?? '—'],
      ['Approved By',            payload.approvedBy ?? '—'],
      ['Approved At',            this.formatDate(payload.approvedAt)],
    ];

    infoRows.forEach(([label, value], i) => {
      ({ y, page } = this.checkPageBreak(doc, y, 8, page));
      if (i % 2 === 0) {
        doc.setFillColor(...this.colors.bgCard);
        doc.setGState(doc.GState({ opacity: 0.4 }));
        doc.rect(this.MARGIN + 6, y - 4, this.CONTENT_W, 7, 'F');
        doc.setGState(doc.GState({ opacity: 1 }));
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(...this.colors.slateLight);
      doc.text(label, this.MARGIN + 10, y);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...this.colors.white);
      doc.text(value, this.MARGIN + 75, y);
      y += 7;
    });

    y += 4;

    // KPIs
    ({ y, page } = this.checkPageBreak(doc, y, 30, page));
    y = this.sectionTitle(doc, 'Risk Score Overview', y, this.colors.blue);
    const kpiW = (this.CONTENT_W - 8) / 3;
    [
      { label: 'Scenarios Analyzed', value: String(payload.scenarioCount ?? 0), color: this.colors.blue },
      { label: 'Overall Raw Risk',   value: String(payload.overallRiskScore ?? '—'), color: this.colors.red },
      { label: 'Residual Risk',      value: String(payload.overallResidualScore ?? '—'), color: this.colors.green },
    ].forEach((k, i) => {
      this.kpiCard(doc, k.label, k.value, this.MARGIN + 6 + i * (kpiW + 4), y, kpiW, 18, k.color);
    });
    y += 26;

    // Scenarios table
    ({ y, page } = this.checkPageBreak(doc, y, 40, page));
    y = this.sectionTitle(doc, 'Risk Scenarios', y, this.colors.blue);
    const cols = [
      { label: 'Scenario',          x: this.MARGIN + 8,  w: 55 },
      { label: 'Asset',             x: this.MARGIN + 68,  w: 30 },
      { label: 'Threat',            x: this.MARGIN + 103, w: 30 },
      { label: 'Raw Score',         x: this.MARGIN + 138, w: 18 },
      { label: 'Residual',          x: this.MARGIN + 158, w: 18 },
      { label: 'Strategy',          x: this.MARGIN + 175, w: 25 },
    ];
    y = this.tableHeader(doc, cols, y);

    (payload.scenarios ?? []).forEach((s: any, idx: number) => {
      ({ y, page } = this.checkPageBreak(doc, y, 10, page));
      y = this.tableRow(doc, [
        { value: s.name ?? '—',            x: this.MARGIN + 8,  w: 55, bold: true },
        { value: s.assetName ?? '—',        x: this.MARGIN + 68,  w: 30 },
        { value: s.threatName ?? '—',       x: this.MARGIN + 103, w: 30 },
        { value: String(s.rawRiskScore ?? '—'), x: this.MARGIN + 138, w: 18 },
        { value: String(s.residualRiskScore ?? '—'), x: this.MARGIN + 158, w: 18 },
        { value: s.treatmentStrategy ?? '—', x: this.MARGIN + 175, w: 25 },
      ], y, idx % 2 === 0);
    });
  }

  // ── TREATMENT STATUS ──────────────────────────────────────────────────────

  private buildTreatmentStatus(doc: any, report: Report, payload: any): void {
    let y = this.drawCover(doc, report, 'Treatment Status', this.colors.green);
    let page = 1;

    // KPI row
    y = this.sectionTitle(doc, 'Treatment Plans Overview', y + 5, this.colors.green);
    const byStatus = payload.byStatus ?? {};
    const kpiW = (this.CONTENT_W - 16) / 5;
    [
      { label: 'Draft',       value: byStatus.DRAFT ?? 0,        color: this.colors.slate },
      { label: 'Approved',    value: byStatus.APPROVED ?? 0,     color: this.colors.blue },
      { label: 'In Progress', value: byStatus.IN_PROGRESS ?? 0,  color: this.colors.amber },
      { label: 'Completed',   value: byStatus.COMPLETED ?? 0,    color: this.colors.green },
      { label: 'Cancelled',   value: byStatus.CANCELLED ?? 0,    color: this.colors.red },
    ].forEach((k, i) => {
      this.kpiCard(doc, k.label, String(k.value), this.MARGIN + 6 + i * (kpiW + 4), y, kpiW, 18, k.color);
    });
    y += 26;

    // Average progress
    ({ y, page } = this.checkPageBreak(doc, y, 20, page));
    doc.setFillColor(...this.colors.bgCard);
    doc.roundedRect(this.MARGIN + 6, y, this.CONTENT_W, 14, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...this.colors.slateLight);
    doc.text('Average Progress Across All Plans', this.MARGIN + 10, y + 5);
    const progress = payload.averageProgressPct ?? 0;
    // Progress bar
    doc.setFillColor(...this.colors.border);
    doc.roundedRect(this.MARGIN + 10, y + 7, this.CONTENT_W - 12, 4, 1, 1, 'F');
    doc.setFillColor(...this.colors.green);
    doc.roundedRect(this.MARGIN + 10, y + 7, Math.max(2, (this.CONTENT_W - 12) * progress / 100), 4, 1, 1, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(...this.colors.green);
    doc.text(`${progress}%`, this.PAGE_W - this.MARGIN - 10, y + 11);
    y += 22;

    // Plans table
    ({ y, page } = this.checkPageBreak(doc, y, 40, page));
    y = this.sectionTitle(doc, 'Treatment Plan Details', y, this.colors.green);
    const cols = [
      { label: 'Plan Title',       x: this.MARGIN + 8,  w: 55 },
      { label: 'Status',           x: this.MARGIN + 68,  w: 25 },
      { label: 'Progress',         x: this.MARGIN + 96,  w: 20 },
      { label: 'Due Date',         x: this.MARGIN + 119, w: 25 },
      { label: 'Actions (Done/Total)', x: this.MARGIN + 147, w: 30 },
      { label: 'Budget',           x: this.MARGIN + 170, w: 25 },
    ];
    y = this.tableHeader(doc, cols, y);

    (payload.plans ?? []).forEach((p: any, idx: number) => {
      ({ y, page } = this.checkPageBreak(doc, y, 10, page));
      y = this.tableRow(doc, [
        { value: p.title ?? '—',                        x: this.MARGIN + 8,  w: 55, bold: true },
        { value: (p.status ?? '—').replace('_', ' '),  x: this.MARGIN + 68,  w: 25 },
        { value: `${p.progressPct ?? 0}%`,             x: this.MARGIN + 96,  w: 20 },
        { value: this.formatDate(p.dueDate),           x: this.MARGIN + 119, w: 25 },
        { value: `${p.completedActions ?? 0} / ${p.totalActions ?? 0}`, x: this.MARGIN + 147, w: 30 },
        { value: p.estimatedBudget ? `$${p.estimatedBudget}` : '—', x: this.MARGIN + 170, w: 25 },
      ], y, idx % 2 === 0);
    });
  }

  // ── CONTROL EFFECTIVENESS ─────────────────────────────────────────────────

  private buildControlEffectiveness(doc: any, report: Report, payload: any): void {
    let y = this.drawCover(doc, report, 'Control Effectiveness', this.colors.teal);
    let page = 1;

    // Status KPIs
    y = this.sectionTitle(doc, 'Controls by Status', y + 5, this.colors.teal);
    const byStatus = payload.byStatus ?? {};
    const kpiW = (this.CONTENT_W - 16) / 5;
    [
      { label: 'Planned',      value: byStatus.PLANNED ?? 0,      color: this.colors.slate },
      { label: 'Implemented',  value: byStatus.IMPLEMENTED ?? 0,  color: this.colors.teal },
      { label: 'Under Review', value: byStatus.UNDER_REVIEW ?? 0, color: this.colors.amber },
      { label: 'Ineffective',  value: byStatus.INEFFECTIVE ?? 0,  color: this.colors.red },
      { label: 'Retired',      value: byStatus.RETIRED ?? 0,      color: this.colors.purple },
    ].forEach((k, i) => {
      this.kpiCard(doc, k.label, String(k.value), this.MARGIN + 6 + i * (kpiW + 4), y, kpiW, 18, k.color);
    });
    y += 26;

    // Effectiveness breakdown
    ({ y, page } = this.checkPageBreak(doc, y, 30, page));
    y = this.sectionTitle(doc, 'Effectiveness Breakdown', y, this.colors.teal);
    const byEff = payload.byEffectiveness ?? {};
    const effRows = [
      { label: 'Fully Effective',   value: byEff.FULLY_EFFECTIVE ?? 0,   color: this.colors.teal },
      { label: 'Largely Effective', value: byEff.LARGELY_EFFECTIVE ?? 0, color: this.colors.green },
      { label: 'Partial',           value: byEff.PARTIAL ?? 0,           color: this.colors.amber },
      { label: 'Ineffective',       value: byEff.INEFFECTIVE ?? 0,       color: this.colors.red },
      { label: 'Not Reviewed',      value: byEff.NOT_REVIEWED ?? 0,      color: this.colors.slate },
    ];
    const total = effRows.reduce((a, r) => a + Number(r.value), 0) || 1;
    effRows.forEach(r => {
      ({ y, page } = this.checkPageBreak(doc, y, 9, page));
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...this.colors.slateLight);
      doc.text(r.label, this.MARGIN + 8, y);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...r.color);
      doc.text(String(r.value), this.MARGIN + 65, y);
      // Mini bar
      const barW = (this.CONTENT_W - 85) * Number(r.value) / total;
      doc.setFillColor(...this.colors.border);
      doc.roundedRect(this.MARGIN + 75, y - 4, this.CONTENT_W - 85, 4.5, 1, 1, 'F');
      if (barW > 0) {
        doc.setFillColor(...r.color);
        doc.roundedRect(this.MARGIN + 75, y - 4, barW, 4.5, 1, 1, 'F');
      }
      y += 8;
    });
    y += 4;

    // Controls table
    ({ y, page } = this.checkPageBreak(doc, y, 40, page));
    y = this.sectionTitle(doc, 'Control Details', y, this.colors.teal);
    const cols = [
      { label: 'ISO Ref',        x: this.MARGIN + 8,  w: 20 },
      { label: 'Title',          x: this.MARGIN + 30,  w: 55 },
      { label: 'Status',         x: this.MARGIN + 90,  w: 28 },
      { label: 'Effectiveness',  x: this.MARGIN + 122, w: 35 },
      { label: 'Next Review',    x: this.MARGIN + 158, w: 30 },
    ];
    y = this.tableHeader(doc, cols, y);

    (payload.controls ?? []).forEach((c: any, idx: number) => {
      ({ y, page } = this.checkPageBreak(doc, y, 10, page));
      y = this.tableRow(doc, [
        { value: c.isoReference ?? '—',         x: this.MARGIN + 8,  w: 20 },
        { value: c.title ?? '—',                x: this.MARGIN + 30,  w: 55, bold: true },
        { value: (c.status ?? '—').replace('_', ' '), x: this.MARGIN + 90, w: 28 },
        { value: c.effectiveness ? (c.effectiveness as string).replace('_', ' ') : 'Not Reviewed', x: this.MARGIN + 122, w: 35 },
        { value: this.formatDate(c.nextReviewDate), x: this.MARGIN + 158, w: 30 },
      ], y, idx % 2 === 0);
    });
  }

  // ── VULNERABILITY SUMMARY ─────────────────────────────────────────────────

  private buildVulnerabilitySummary(doc: any, report: Report, payload: any): void {
    let y = this.drawCover(doc, report, 'Vulnerability Summary', this.colors.orange);
    let page = 1;

    // KPIs
    y = this.sectionTitle(doc, 'Vulnerability Overview', y + 5, this.colors.orange);
    const kpiW = (this.CONTENT_W - 12) / 4;
    const byCrit = payload.byCriticality ?? {};
    [
      { label: 'Total Vulnerabilities', value: payload.totalVulnerabilities ?? 0, color: this.colors.slateLight },
      { label: 'Critical',  value: byCrit.CRITICAL ?? 0,  color: this.colors.critical },
      { label: 'High',      value: byCrit.HIGH ?? 0,       color: this.colors.high },
      { label: 'Open Critical (Urgent)', value: payload.openCritical ?? 0, color: this.colors.red },
    ].forEach((k, i) => {
      this.kpiCard(doc, k.label, String(k.value), this.MARGIN + 6 + i * (kpiW + 4), y, kpiW, 18, k.color);
    });
    y += 26;

    // By status breakdown
    ({ y, page } = this.checkPageBreak(doc, y, 30, page));
    y = this.sectionTitle(doc, 'Status Breakdown', y, this.colors.orange);
    const byStatus = payload.byStatus ?? {};
    const statusColors: Record<string, [number,number,number]> = {
      OPEN:        this.colors.red,
      IN_PROGRESS: this.colors.amber,
      RESOLVED:    this.colors.green,
      ACCEPTED:    this.colors.blue,
      FALSE_POSITIVE: this.colors.slate,
    };
    Object.entries(byStatus).forEach(([status, count]) => {
      ({ y, page } = this.checkPageBreak(doc, y, 9, page));
      const color = statusColors[status] ?? this.colors.slate;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...this.colors.slateLight);
      doc.text(status.replace('_', ' '), this.MARGIN + 8, y);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...color);
      doc.text(String(count), this.MARGIN + 65, y);
      y += 8;
    });
    y += 4;

    // Vuln table
    ({ y, page } = this.checkPageBreak(doc, y, 40, page));
    y = this.sectionTitle(doc, 'Vulnerability Details (sorted by criticality)', y, this.colors.orange);
    const cols = [
      { label: 'Title',        x: this.MARGIN + 8,  w: 55 },
      { label: 'CVE ID',       x: this.MARGIN + 68,  w: 25 },
      { label: 'CVSS Score',   x: this.MARGIN + 96,  w: 18 },
      { label: 'Criticality',  x: this.MARGIN + 118, w: 22 },
      { label: 'Status',       x: this.MARGIN + 143, w: 22 },
      { label: 'Source',       x: this.MARGIN + 168, w: 20 },
    ];
    y = this.tableHeader(doc, cols, y);

    (payload.vulnerabilities ?? []).forEach((v: any, idx: number) => {
      ({ y, page } = this.checkPageBreak(doc, y, 10, page));
      y = this.tableRow(doc, [
        { value: v.title ?? '—',         x: this.MARGIN + 8,  w: 55, bold: true },
        { value: v.cveId ?? '—',         x: this.MARGIN + 68,  w: 25 },
        { value: String(v.cvssScore ?? '—'), x: this.MARGIN + 96, w: 18 },
        { value: '',                      x: this.MARGIN + 118, w: 22 },
        { value: (v.status ?? '—').replace('_', ' '), x: this.MARGIN + 143, w: 22 },
        { value: v.source ?? '—',        x: this.MARGIN + 168, w: 20 },
      ], y, idx % 2 === 0);
      this.riskChip(doc, v.criticality, this.MARGIN + 118, y - 2);
    });
  }

  // ── EXECUTIVE SUMMARY ─────────────────────────────────────────────────────

  private buildExecutiveSummary(doc: any, report: Report, payload: any): void {
    let y = this.drawCover(doc, report, 'Executive Summary', this.colors.purple);
    let page = 1;

    const kpis = payload.kpis ?? {};

    // KPI grid row 1
    y = this.sectionTitle(doc, 'Key Performance Indicators', y + 5, this.colors.purple);
    const kpiW = (this.CONTENT_W - 12) / 4;
    [
      { label: 'Total Assets',          value: String(kpis.totalAssets ?? 0),         color: this.colors.blue },
      { label: 'Total Vulnerabilities', value: String(kpis.totalVulnerabilities ?? 0), color: this.colors.orange },
      { label: 'Open Vulnerabilities',  value: String(kpis.openVulnerabilities ?? 0),  color: this.colors.red },
      { label: 'Critical Vulns',        value: String(kpis.criticalVulnerabilities ?? 0), color: this.colors.critical },
    ].forEach((k, i) => {
      this.kpiCard(doc, k.label, k.value, this.MARGIN + 6 + i * (kpiW + 4), y, kpiW, 18, k.color);
    });
    y += 26;

    [
      { label: 'Total Scenarios',     value: String(kpis.totalScenarios ?? 0),       color: this.colors.slate },
      { label: 'Avg Raw Risk Score',  value: String(kpis.averageRawRiskScore ?? 0),  color: this.colors.red },
      { label: 'Avg Residual Risk',   value: String(kpis.averageResidualRiskScore ?? 0), color: this.colors.green },
      { label: 'Treatment Plans',     value: String(kpis.totalTreatmentPlans ?? 0),  color: this.colors.amber },
    ].forEach((k, i) => {
      this.kpiCard(doc, k.label, k.value, this.MARGIN + 6 + i * (kpiW + 4), y, kpiW, 18, k.color);
    });
    y += 26;

    // Treatment plans mini-summary
    ({ y, page } = this.checkPageBreak(doc, y, 30, page));
    y = this.sectionTitle(doc, 'Treatment Plans Status', y, this.colors.purple);
    const tp = payload.treatmentPlans ?? {};
    const tpTotal = Number(tp.total ?? 1) || 1;
    [
      { label: 'Completed',   value: tp.completed ?? 0,  color: this.colors.green },
      { label: 'In Progress', value: tp.inProgress ?? 0, color: this.colors.amber },
    ].forEach(row => {
      ({ y, page } = this.checkPageBreak(doc, y, 9, page));
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...this.colors.slateLight);
      doc.text(row.label, this.MARGIN + 8, y);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...row.color);
      doc.text(`${row.value} / ${tp.total ?? 0}`, this.MARGIN + 65, y);
      const barW = (this.CONTENT_W - 85) * Number(row.value) / tpTotal;
      doc.setFillColor(...this.colors.border);
      doc.roundedRect(this.MARGIN + 90, y - 4, this.CONTENT_W - 95, 4.5, 1, 1, 'F');
      if (barW > 0) {
        doc.setFillColor(...row.color);
        doc.roundedRect(this.MARGIN + 90, y - 4, Math.min(barW, this.CONTENT_W - 95), 4.5, 1, 1, 'F');
      }
      y += 8;
    });
    y += 4;

    // Controls mini-summary
    ({ y, page } = this.checkPageBreak(doc, y, 30, page));
    y = this.sectionTitle(doc, 'Controls Overview', y, this.colors.purple);
    const ctrl = payload.controls ?? {};
    const ctrlTotal = Number(ctrl.total ?? 1) || 1;
    [
      { label: 'Total Controls',        value: ctrl.total ?? 0,       color: this.colors.slateLight },
      { label: 'Implemented',           value: ctrl.implemented ?? 0,  color: this.colors.teal },
      { label: 'Ineffective',           value: ctrl.ineffective ?? 0,  color: this.colors.red },
    ].forEach(row => {
      ({ y, page } = this.checkPageBreak(doc, y, 9, page));
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...this.colors.slateLight);
      doc.text(row.label, this.MARGIN + 8, y);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...row.color);
      doc.text(String(row.value), this.MARGIN + 65, y);
      y += 8;
    });
    y += 4;

    // Top 5 risk scenarios
    ({ y, page } = this.checkPageBreak(doc, y, 40, page));
    y = this.sectionTitle(doc, 'Top 5 Highest Risk Scenarios', y, this.colors.purple);
    const cols = [
      { label: '#',             x: this.MARGIN + 8,  w: 8  },
      { label: 'Scenario Name', x: this.MARGIN + 18,  w: 90 },
      { label: 'Raw Score',     x: this.MARGIN + 115, w: 22 },
      { label: 'Residual',      x: this.MARGIN + 140, w: 22 },
      { label: 'Risk Level',    x: this.MARGIN + 165, w: 25 },
    ];
    y = this.tableHeader(doc, cols, y);

    (payload.topRisks ?? []).forEach((s: any, idx: number) => {
      ({ y, page } = this.checkPageBreak(doc, y, 10, page));
      y = this.tableRow(doc, [
        { value: String(idx + 1),             x: this.MARGIN + 8,  w: 8 },
        { value: s.name ?? '—',              x: this.MARGIN + 18,  w: 90, bold: true },
        { value: String(s.rawRiskScore ?? '—'),      x: this.MARGIN + 115, w: 22 },
        { value: String(s.residualRiskScore ?? '—'), x: this.MARGIN + 140, w: 22 },
        { value: '',                          x: this.MARGIN + 165, w: 25 },
      ], y, idx % 2 === 0);
      this.riskChip(doc, s.riskLevel, this.MARGIN + 165, y - 2);
    });
  }

  // ── Utilities ─────────────────────────────────────────────────────────────

  private formatDate(d: any): string {
    if (!d) return '—';
    try {
      return new Date(d).toLocaleDateString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric'
      });
    } catch { return '—'; }
  }

  private dateStr(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private async loadJsPdf(): Promise<any> {
    return new Promise((resolve, reject) => {
      if ((window as any).jspdf) { resolve((window as any).jspdf); return; }
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
      script.onload = () => resolve((window as any).jspdf);
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }
}