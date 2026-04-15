import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuditService } from '../../core/services/audit.service';
import { AuthService } from '../../core/services/auth.service';
import {
  AuditCampaign, AuditChecklistItem,
  AuditFinding, AuditRecommendation, AuditLog, AuditType, ChainIntegrityResult
} from '../../core/models/audit.model';

@Component({
  selector: 'app-audit',
  templateUrl: './audit.component.html',
  styleUrls: ['./audit.component.scss']
})
export class AuditComponent implements OnInit {

  activeTab = 'campaigns';

  // Campaigns
  campaigns: AuditCampaign[] = [];
  totalCampaigns = 0;
  selectedCampaign: AuditCampaign | null = null;
  checklist: AuditChecklistItem[] = [];
  showChecklistModal = false;

  // Findings
  findings: AuditFinding[] = [];
  totalFindings = 0;
  selectedFinding: AuditFinding | null = null;

  // Recommendations
  recommendations: AuditRecommendation[] = [];
  totalRecommendations = 0;
  selectedRecommendation: AuditRecommendation | null = null;

  // Audit Logs
  auditLogs: AuditLog[] = [];
  totalLogs = 0;
  verifying = false;
  integrityResult: ChainIntegrityResult | null = null;

  // Reference data
  auditTypes: AuditType[] = [];
  users: any[] = [];
  currentUserId = '';

  loading = false;
  error = '';
  successMessage = '';

  // Modals
  showCreateCampaignModal = false;
  showEditCampaignModal = false;
  showCreateFindingModal = false;
  showEditFindingModal = false;
  showCreateRecommendationModal = false;
  showEditRecommendationModal = false;
  showAddChecklistItemModal = false;

  // Forms
  createCampaignForm!: FormGroup;
  editCampaignForm!: FormGroup;
  createFindingForm!: FormGroup;
  editFindingForm!: FormGroup;
  createRecommendationForm!: FormGroup;
  editRecommendationForm!: FormGroup;
  addChecklistItemForm!: FormGroup;

  findingTypes = ['OBSERVATION', 'MINOR_NC', 'MAJOR_NC', 'CRITICAL_NC', 'OPPORTUNITY'];
  findingSeverities = ['MAJOR', 'MINOR', 'INFORMATIONAL', 'CRITICAL'];
  findingStatuses = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'ACCEPTED'];
  checklistResults = ['PASS', 'FAIL', 'NOT_APPLICABLE', 'PARTIAL'];
  recommendationPriorities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
  recommendationStatuses = ['OPEN', 'IN_PROGRESS', 'IMPLEMENTED', 'CANCELLED'];

  constructor(
    private auditService: AuditService,
    public authService: AuthService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.currentUserId = this.authService.getCurrentUser()?.id ?? '';
    this.initForms();
    this.loadCampaigns();
    this.loadFindings();
    this.loadRecommendations();
  //  this.loadAuditLogs();
    this.loadAuditTypes();
    this.loadUsers();
  }

  initForms(): void {
    this.createCampaignForm = this.fb.group({
      title:            ['', Validators.required],
      description:      [''],
      auditTypeId:      [''],
      scope:            [''],
      auditorId:        [this.currentUserId],
      auditeeId:        [''],
      plannedStartDate: [''],
      plannedEndDate:   ['']
    });

    this.editCampaignForm = this.fb.group({
      title:            [''],
      description:      [''],
      auditTypeId:      [''],
      scope:            [''],
      auditorId:        [''],
      auditeeId:        [''],
      plannedStartDate: [''],
      plannedEndDate:   ['']
    });

    this.createFindingForm = this.fb.group({
      campaignId:   ['', Validators.required],
      title:        ['', Validators.required],
      description:  [''],
      findingType:  ['OBSERVATION', Validators.required],
      severity:     ['MINOR', Validators.required],
      category:     [''],
      evidence:     [''],
      recommendation: ['']
    });

    this.editFindingForm = this.fb.group({
      title:        [''],
      description:  [''],
      findingType:  [''],
      severity:     [''],
      category:     [''],
      evidence:     [''],
      recommendation: ['']
    });

    this.createRecommendationForm = this.fb.group({
      campaignId:  ['', Validators.required],
      findingId:   [''],
      title:       ['', Validators.required],
      description: [''],
      priority:    ['MEDIUM', Validators.required],
      assigneeId:  [this.currentUserId],
      dueDate:     ['']
    });

    this.editRecommendationForm = this.fb.group({
      title:       [''],
      description: [''],
      priority:    [''],
      assigneeId:  [''],
      dueDate:     ['']
    });

    this.addChecklistItemForm = this.fb.group({
      category:         [''],
      question:         ['', Validators.required],
      expectedEvidence: [''],
      result:           [''],
      actualEvidence:   [''],
      comment:          ['']
    });
  }

  setTab(tab: string): void { this.activeTab = tab; }

  copyToClipboard(value: string): void {
    navigator.clipboard.writeText(value).catch(() => {});
  }

  verifyIntegrity(): void {
    this.verifying = true;
    this.integrityResult = null;
    this.auditService.verifyChainIntegrity().subscribe({
      next: (result) => { this.integrityResult = result; this.verifying = false; },
      error: () => { this.verifying = false; }
    });
  }

  // ── Load ──
  loadCampaigns(): void {
    this.loading = true;
    this.auditService.getCampaigns().subscribe({
      next: (d) => { this.campaigns = d.content; this.totalCampaigns = d.totalElements; this.loading = false; },
      error: () => { this.error = 'Erreur chargement campagnes.'; this.loading = false; }
    });
  }

  loadFindings(): void {
    this.auditService.getFindings().subscribe({
      next: (d) => { this.findings = d.content; this.totalFindings = d.totalElements; },
      error: () => {}
    });
  }

  loadRecommendations(): void {
    this.auditService.getRecommendations().subscribe({
      next: (d) => { this.recommendations = d.content; this.totalRecommendations = d.totalElements; },
      error: () => {}
    });
  }

  loadAuditLogs(): void {
    this.auditService.getAuditLogs().subscribe({
      next: (d) => { this.auditLogs = d.content; this.totalLogs = d.totalElements; },
      error: () => {}
    });
  }

  loadAuditTypes(): void {
    this.auditService.getAuditTypes().subscribe({
      next: (d) => this.auditTypes = d,
      error: () => {}
    });
  }

  loadUsers(): void {
    this.auditService.getUsers().subscribe({
      next: (data) => {
        const current = data.find(u => u.id === this.currentUserId);
        const others = data.filter(u => u.id !== this.currentUserId);
        this.users = current ? [current, ...others] : others;
      },
      error: () => {}
    });
  }

  // ── Campaign actions ──
  openCreateCampaign(): void {
    this.createCampaignForm.reset({ auditorId: this.currentUserId });
    this.showCreateCampaignModal = true;
  }

  openEditCampaign(c: AuditCampaign): void {
    this.selectedCampaign = c;
    this.editCampaignForm.patchValue({
      title:            c.title,
      description:      c.description,
      auditTypeId:      c.auditType?.id,
      scope:            c.scope,
      auditorId:        c.auditorId,
      auditeeId:        c.auditeeId,
      plannedStartDate: c.plannedStartDate?.substring(0, 10),
      plannedEndDate:   c.plannedEndDate?.substring(0, 10)
    });
    this.showEditCampaignModal = true;
  }

  openChecklist(c: AuditCampaign): void {
    this.selectedCampaign = c;
    this.auditService.getChecklist(c.id).subscribe({
      next: (data) => { this.checklist = data; this.showChecklistModal = true; },
      error: () => this.error = 'Erreur chargement checklist.'
    });
  }

  submitCreateCampaign(): void {
    if (this.createCampaignForm.invalid) return;
    this.loading = true;
    this.auditService.createCampaign(this.createCampaignForm.value).subscribe({
      next: () => {
        this.successMessage = 'Campagne créée.';
        this.showCreateCampaignModal = false;
        this.loading = false;
        this.loadCampaigns();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => { this.error = 'Erreur création.'; this.loading = false; }
    });
  }

  submitEditCampaign(): void {
    if (!this.selectedCampaign) return;
    this.loading = true;
    this.auditService.updateCampaign(this.selectedCampaign.id, this.editCampaignForm.value).subscribe({
      next: () => {
        this.successMessage = 'Campagne modifiée.';
        this.showEditCampaignModal = false;
        this.loading = false;
        this.loadCampaigns();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => { this.error = 'Erreur modification.'; this.loading = false; }
    });
  }

  startCampaign(id: string): void {
    if (!confirm('Démarrer cette campagne ?')) return;
    this.auditService.startCampaign(id).subscribe({
      next: () => { this.successMessage = 'Campagne démarrée.'; this.loadCampaigns(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur démarrage.'
    });
  }

  submitCampaign(id: string): void {
    if (!confirm('Soumettre cette campagne ?')) return;
    this.auditService.submitCampaign(id).subscribe({
      next: () => { this.successMessage = 'Campagne soumise.'; this.loadCampaigns(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur soumission.'
    });
  }

  completeCampaign(id: string): void {
    if (!confirm('Terminer cette campagne ?')) return;
    this.auditService.completeCampaign(id).subscribe({
      next: () => { this.successMessage = 'Campagne terminée.'; this.loadCampaigns(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur completion.'
    });
  }

  cancelCampaign(id: string): void {
    if (!confirm('Annuler cette campagne ?')) return;
    this.auditService.cancelCampaign(id).subscribe({
      next: () => { this.successMessage = 'Campagne annulée.'; this.loadCampaigns(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur annulation.'
    });
  }

  deleteCampaign(id: string): void {
    if (!confirm('Supprimer cette campagne ?')) return;
    this.auditService.deleteCampaign(id).subscribe({
      next: () => { this.successMessage = 'Campagne supprimée.'; this.loadCampaigns(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur suppression.'
    });
  }

  submitAddChecklistItem(): void {
    if (!this.selectedCampaign || this.addChecklistItemForm.invalid) return;
    this.auditService.addChecklistItem(this.selectedCampaign.id, this.addChecklistItemForm.value).subscribe({
      next: (item) => {
        this.checklist.push(item);
        this.addChecklistItemForm.reset();
        this.successMessage = 'Item ajouté.';
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur ajout item.'
    });
  }

  deleteChecklistItem(itemId: string): void {
    if (!this.selectedCampaign) return;
    if (!confirm('Supprimer cet item ?')) return;
    this.auditService.deleteChecklistItem(this.selectedCampaign.id, itemId).subscribe({
      next: () => {
        this.checklist = this.checklist.filter(i => i.id !== itemId);
        this.successMessage = 'Item supprimé.';
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur suppression.'
    });
  }

  // ── Finding actions ──
  openCreateFinding(): void {
    this.createFindingForm.reset({ findingType: 'OBSERVATION', severity: 'MEDIUM' });
    this.showCreateFindingModal = true;
  }

  openEditFinding(f: AuditFinding): void {
    this.selectedFinding = f;
    this.editFindingForm.patchValue({
      title:          f.title,
      description:    f.description,
      findingType:    f.findingType,
      severity:       f.severity,
      category:       f.category,
      evidence:       f.evidence,
      recommendation: f.recommendation
    });
    this.showEditFindingModal = true;
  }

  submitCreateFinding(): void {
    if (this.createFindingForm.invalid) return;
    this.loading = true;
    this.auditService.createFinding(this.createFindingForm.value).subscribe({
      next: () => {
        this.successMessage = 'Constat créé.';
        this.showCreateFindingModal = false;
        this.loading = false;
        this.loadFindings();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => { this.error = 'Erreur création.'; this.loading = false; }
    });
  }

  submitEditFinding(): void {
    if (!this.selectedFinding) return;
    this.loading = true;
    this.auditService.updateFinding(this.selectedFinding.id, this.editFindingForm.value).subscribe({
      next: () => {
        this.successMessage = 'Constat modifié.';
        this.showEditFindingModal = false;
        this.loading = false;
        this.loadFindings();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => { this.error = 'Erreur modification.'; this.loading = false; }
    });
  }

  updateFindingStatus(id: string, status: string): void {
    this.auditService.updateFindingStatus(id, status).subscribe({
      next: () => { this.successMessage = 'Statut mis à jour.'; this.loadFindings(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur mise à jour statut.'
    });
  }

  deleteFinding(id: string): void {
    if (!confirm('Supprimer ce constat ?')) return;
    this.auditService.deleteFinding(id).subscribe({
      next: () => { this.successMessage = 'Constat supprimé.'; this.loadFindings(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur suppression.'
    });
  }

  // ── Recommendation actions ──
  openCreateRecommendation(): void {
    this.createRecommendationForm.reset({ priority: 'MEDIUM', assigneeId: this.currentUserId });
    this.showCreateRecommendationModal = true;
  }

  openEditRecommendation(r: AuditRecommendation): void {
    this.selectedRecommendation = r;
    this.editRecommendationForm.patchValue({
      title:       r.title,
      description: r.description,
      priority:    r.priority,
      assigneeId:  r.assigneeId,
      dueDate:     r.dueDate?.substring(0, 10)
    });
    this.showEditRecommendationModal = true;
  }

  submitCreateRecommendation(): void {
    if (this.createRecommendationForm.invalid) return;
    this.loading = true;
    this.auditService.createRecommendation(this.createRecommendationForm.value).subscribe({
      next: () => {
        this.successMessage = 'Recommandation créée.';
        this.showCreateRecommendationModal = false;
        this.loading = false;
        this.loadRecommendations();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => { this.error = 'Erreur création.'; this.loading = false; }
    });
  }

  submitEditRecommendation(): void {
    if (!this.selectedRecommendation) return;
    this.loading = true;
    this.auditService.updateRecommendation(this.selectedRecommendation.id, this.editRecommendationForm.value).subscribe({
      next: () => {
        this.successMessage = 'Recommandation modifiée.';
        this.showEditRecommendationModal = false;
        this.loading = false;
        this.loadRecommendations();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => { this.error = 'Erreur modification.'; this.loading = false; }
    });
  }

  updateRecommendationStatus(id: string, status: string): void {
    this.auditService.updateRecommendationStatus(id, status).subscribe({
      next: () => { this.successMessage = 'Statut mis à jour.'; this.loadRecommendations(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur mise à jour statut.'
    });
  }

  deleteRecommendation(id: string): void {
    if (!confirm('Supprimer cette recommandation ?')) return;
    this.auditService.deleteRecommendation(id).subscribe({
      next: () => { this.successMessage = 'Recommandation supprimée.'; this.loadRecommendations(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur suppression.'
    });
  }

  // ── Helpers ──
  getUserName(user: any): string {
    if (!user) return '—';
    return `${user.firstname} ${user.lastname}`;
  }

  getUserById(id: string): string {
    const u = this.users.find(u => u.id === id);
    return u ? `${u.firstname} ${u.lastname}` : id ?? '—';
  }

  getCampaignTitle(id: string): string {
    return this.campaigns.find(c => c.id === id)?.title ?? id;
  }

  getCampaignStatusClass(status: string): string {
    switch (status) {
      case 'COMPLETED':    return 'badge-resolved';
      case 'IN_PROGRESS':  return 'badge-progress';
      case 'PLANNED':      return 'badge-open';
      case 'UNDER_REVIEW': return 'badge-medium';
      case 'CANCELLED':    return 'badge-default';
      default:             return 'badge-default';
    }
  }

  getFindingSeverityClass(severity: string): string {
    switch (severity) {
      case 'CRITICAL': return 'badge-critical';
      case 'HIGH':     return 'badge-high';
      case 'MEDIUM':   return 'badge-medium';
      case 'LOW':      return 'badge-low';
      default:         return 'badge-default';
    }
  }

  getFindingStatusClass(status: string): string {
    switch (status) {
      case 'RESOLVED':    return 'badge-resolved';
      case 'IN_PROGRESS': return 'badge-progress';
      case 'OPEN':        return 'badge-open';
      case 'ACCEPTED':    return 'badge-accepted';
      default:            return 'badge-default';
    }
  }

  getRecommendationPriorityClass(priority: string): string {
    switch (priority) {
      case 'CRITICAL': return 'badge-critical';
      case 'HIGH':     return 'badge-high';
      case 'MEDIUM':   return 'badge-medium';
      case 'LOW':      return 'badge-low';
      default:         return 'badge-default';
    }
  }

  getRecommendationStatusClass(status: string): string {
    switch (status) {
      case 'IMPLEMENTED': return 'badge-resolved';
      case 'IN_PROGRESS': return 'badge-progress';
      case 'OPEN':        return 'badge-open';
      case 'CANCELLED':   return 'badge-default';
      default:            return 'badge-default';
    }
  }

  getChecklistResultClass(result: string): string {
    switch (result) {
      case 'PASS':            return 'badge-resolved';
      case 'FAIL':            return 'badge-critical';
      case 'PARTIAL':         return 'badge-medium';
      case 'NOT_APPLICABLE':  return 'badge-default';
      default:                return 'badge-default';
    }
  }
}