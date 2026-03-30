import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ComplianceService } from '../../core/services/compliance.service';
import { AuthService } from '../../core/services/auth.service';
import {
  ComplianceFramework, ComplianceRequirement,
  ComplianceEvaluation, ComplianceEvaluationItem,
  ComplianceActionPlan
} from '../../core/models/compliance.model';

@Component({
  selector: 'app-compliance',
  templateUrl: './compliance.component.html',
  styleUrls: ['./compliance.component.scss']
})
export class ComplianceComponent implements OnInit {

  activeTab = 'frameworks';

  // Frameworks
  frameworks: ComplianceFramework[] = [];
  totalFrameworks = 0;
  selectedFramework: ComplianceFramework | null = null;
  requirements: ComplianceRequirement[] = [];
  showRequirementsModal = false;

  // Evaluations
  evaluations: ComplianceEvaluation[] = [];
  totalEvaluations = 0;
  selectedEvaluation: ComplianceEvaluation | null = null;
  evaluationItems: ComplianceEvaluationItem[] = [];
  showItemsModal = false;

  // Action Plans
  actionPlans: ComplianceActionPlan[] = [];
  totalActionPlans = 0;

  // Users
  users: any[] = [];
  currentUserId = '';

  loading = false;
  error = '';
  successMessage = '';

  // Modals
  showCreateFrameworkModal = false;
  showEditFrameworkModal = false;
  showCreateRequirementModal = false;
  showCreateEvaluationModal = false;
  showEditEvaluationModal = false;
  showAddItemModal = false;
  showCreateActionPlanModal = false;
  showEditActionPlanModal = false;

  selectedActionPlan: ComplianceActionPlan | null = null;

  // Forms
  createFrameworkForm!: FormGroup;
  editFrameworkForm!: FormGroup;
  createRequirementForm!: FormGroup;
  createEvaluationForm!: FormGroup;
  editEvaluationForm!: FormGroup;
  addItemForm!: FormGroup;
  createActionPlanForm!: FormGroup;
  editActionPlanForm!: FormGroup;

frameworkTypes = [
  'INTERNATIONAL_STANDARD',
  'INDUSTRY_STANDARD',
  'REGULATION',
  'INTERNAL_POLICY'
];  
complianceLevels = ['FULLY_COMPLIANT', 'PARTIALLY_COMPLIANT', 'NON_COMPLIANT', 'NOT_APPLICABLE'];
actionPlanPriorities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
actionPlanStatuses = ['OPEN', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];

  constructor(
    private complianceService: ComplianceService,
    private authService: AuthService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.currentUserId = this.authService.getCurrentUser()?.id ?? '';
    this.initForms();
    this.loadFrameworks();
    this.loadEvaluations();
    this.loadActionPlans();
    this.loadUsers();
  }

  initForms(): void {
    this.createFrameworkForm = this.fb.group({
      name:          ['', Validators.required],
      description:   [''],
      frameworkType: ['ISO', Validators.required],
      version:       [''],
      issuer:        [''],
      effectiveDate: ['']
    });

    this.editFrameworkForm = this.fb.group({
      name:          [''],
      description:   [''],
      frameworkType: [''],
      version:       [''],
      issuer:        [''],
      effectiveDate: ['']
    });

    this.createRequirementForm = this.fb.group({
      frameworkId:  ['', Validators.required],
      code:         ['', Validators.required],
      title:        ['', Validators.required],
      description:  [''],
      category:     [''],
      mandatory:    [true, Validators.required]
    });

    this.createEvaluationForm = this.fb.group({
      frameworkId:  ['', Validators.required],
      title:        ['', Validators.required],
      description:  [''],
      scope:        [''],
      evaluatorId:  [this.currentUserId],
      startDate:    [''],
      endDate:      ['']
    });

    this.editEvaluationForm = this.fb.group({
      title:       [''],
      description: [''],
      scope:       [''],
      evaluatorId: [''],
      startDate:   [''],
      endDate:     ['']
    });

    this.addItemForm = this.fb.group({
      requirementId:  ['', Validators.required],
      complianceLevel:['FULLY_COMPLIANT', Validators.required],
      comment:        [''],
      evidence:       ['']
    });

    this.createActionPlanForm = this.fb.group({
      evaluationId:  ['', Validators.required],
      requirementId: [''],
      title:         ['', Validators.required],
      description:   [''],
      priority:      ['MEDIUM', Validators.required],
      assigneeId:    [this.currentUserId],
      dueDate:       ['']
    });

    this.editActionPlanForm = this.fb.group({
      title:       [''],
      description: [''],
      priority:    [''],
      assigneeId:  [''],
      dueDate:     ['']
    });
  }

  setTab(tab: string): void { this.activeTab = tab; }

  // ── Load ──
  loadFrameworks(): void {
    this.loading = true;
    this.complianceService.getFrameworks().subscribe({
      next: (d) => { this.frameworks = d.content; this.totalFrameworks = d.totalElements; this.loading = false; },
      error: () => { this.error = 'Erreur chargement frameworks.'; this.loading = false; }
    });
  }

  loadEvaluations(): void {
    this.complianceService.getEvaluations().subscribe({
      next: (d) => { this.evaluations = d.content; this.totalEvaluations = d.totalElements; },
      error: () => {}
    });
  }

  loadActionPlans(): void {
    this.complianceService.getActionPlans().subscribe({
      next: (d) => { this.actionPlans = d.content; this.totalActionPlans = d.totalElements; },
      error: () => {}
    });
  }

  loadUsers(): void {
    this.complianceService.getUsers().subscribe({
      next: (data) => {
        const current = data.find(u => u.id === this.currentUserId);
        const others = data.filter(u => u.id !== this.currentUserId);
        this.users = current ? [current, ...others] : others;
      },
      error: () => {}
    });
  }

  // ── Framework actions ──
  openCreateFramework(): void {
    this.createFrameworkForm.reset({ frameworkType: 'ISO' });
    this.showCreateFrameworkModal = true;
  }

  openEditFramework(fw: ComplianceFramework): void {
    this.selectedFramework = fw;
    this.editFrameworkForm.patchValue({
      name:          fw.name,
      description:   fw.description,
      frameworkType: fw.frameworkType,
      version:       fw.version,
      issuer:        fw.issuer,
      effectiveDate: fw.effectiveDate?.substring(0, 10)
    });
    this.showEditFrameworkModal = true;
  }

  openRequirements(fw: ComplianceFramework): void {
    this.selectedFramework = fw;
    this.createRequirementForm.patchValue({ frameworkId: fw.id });
    this.complianceService.getRequirements(fw.id).subscribe({
      next: (data) => { this.requirements = data; this.showRequirementsModal = true; },
      error: () => this.error = 'Erreur chargement exigences.'
    });
  }

  submitCreateFramework(): void {
    if (this.createFrameworkForm.invalid) return;
    this.loading = true;
    this.complianceService.createFramework(this.createFrameworkForm.value).subscribe({
      next: () => {
        this.successMessage = 'Framework créé.';
        this.showCreateFrameworkModal = false;
        this.loading = false;
        this.loadFrameworks();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => { this.error = 'Erreur création.'; this.loading = false; }
    });
  }

  submitEditFramework(): void {
    if (!this.selectedFramework) return;
    this.loading = true;
    this.complianceService.updateFramework(this.selectedFramework.id, this.editFrameworkForm.value).subscribe({
      next: () => {
        this.successMessage = 'Framework modifié.';
        this.showEditFrameworkModal = false;
        this.loading = false;
        this.loadFrameworks();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => { this.error = 'Erreur modification.'; this.loading = false; }
    });
  }

  deprecateFramework(id: string): void {
    if (!confirm('Déprécier ce framework ?')) return;
    this.complianceService.deprecateFramework(id).subscribe({
      next: () => { this.successMessage = 'Framework déprécié.'; this.loadFrameworks(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur.'
    });
  }

  deleteFramework(id: string): void {
    if (!confirm('Supprimer ce framework ?')) return;
    this.complianceService.deleteFramework(id).subscribe({
      next: () => { this.successMessage = 'Framework supprimé.'; this.loadFrameworks(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur suppression.'
    });
  }

  submitCreateRequirement(): void {
    if (this.createRequirementForm.invalid) return;
    this.complianceService.createRequirement(this.createRequirementForm.value).subscribe({
      next: (req) => {
        this.requirements.push(req);
        this.createRequirementForm.patchValue({ code: '', title: '', description: '', category: '' });
        this.successMessage = 'Exigence ajoutée.';
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur ajout exigence.'
    });
  }

  deleteRequirement(id: string): void {
    if (!confirm('Supprimer cette exigence ?')) return;
    this.complianceService.deleteRequirement(id).subscribe({
      next: () => {
        this.requirements = this.requirements.filter(r => r.id !== id);
        this.successMessage = 'Exigence supprimée.';
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur suppression.'
    });
  }

  // ── Evaluation actions ──
  openCreateEvaluation(): void {
    this.createEvaluationForm.reset({ evaluatorId: this.currentUserId });
    this.showCreateEvaluationModal = true;
  }

  openEditEvaluation(eval_: ComplianceEvaluation): void {
    this.selectedEvaluation = eval_;
    this.editEvaluationForm.patchValue({
      title:       eval_.title,
      description: eval_.description,
      scope:       eval_.scope,
      evaluatorId: eval_.evaluatorId,
      startDate:   eval_.startDate?.substring(0, 10),
      endDate:     eval_.endDate?.substring(0, 10)
    });
    this.showEditEvaluationModal = true;
  }

  openItems(eval_: ComplianceEvaluation): void {
    this.selectedEvaluation = eval_;
    this.addItemForm.reset({ complianceLevel: 'FULLY_COMPLIANT' });
    this.complianceService.getEvaluationItems(eval_.id).subscribe({
      next: (data) => { this.evaluationItems = data; this.showItemsModal = true; },
      error: () => this.error = 'Erreur chargement items.'
    });
  }

  submitCreateEvaluation(): void {
    if (this.createEvaluationForm.invalid) return;
    this.loading = true;
    this.complianceService.createEvaluation(this.createEvaluationForm.value).subscribe({
      next: () => {
        this.successMessage = 'Évaluation créée.';
        this.showCreateEvaluationModal = false;
        this.loading = false;
        this.loadEvaluations();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => { this.error = 'Erreur création.'; this.loading = false; }
    });
  }

  submitEditEvaluation(): void {
    if (!this.selectedEvaluation) return;
    this.loading = true;
    this.complianceService.updateEvaluation(this.selectedEvaluation.id, this.editEvaluationForm.value).subscribe({
      next: () => {
        this.successMessage = 'Évaluation modifiée.';
        this.showEditEvaluationModal = false;
        this.loading = false;
        this.loadEvaluations();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => { this.error = 'Erreur modification.'; this.loading = false; }
    });
  }

  startEvaluation(id: string): void {
    if (!confirm('Démarrer cette évaluation ?')) return;
    this.complianceService.startEvaluation(id).subscribe({
      next: () => { this.successMessage = 'Évaluation démarrée.'; this.loadEvaluations(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur démarrage.'
    });
  }

  completeEvaluation(id: string): void {
    if (!confirm('Terminer cette évaluation ?')) return;
    this.complianceService.completeEvaluation(id).subscribe({
      next: () => { this.successMessage = 'Évaluation terminée.'; this.loadEvaluations(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur completion.'
    });
  }

  cancelEvaluation(id: string): void {
    if (!confirm('Annuler cette évaluation ?')) return;
    this.complianceService.cancelEvaluation(id).subscribe({
      next: () => { this.successMessage = 'Évaluation annulée.'; this.loadEvaluations(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur annulation.'
    });
  }

  deleteEvaluation(id: string): void {
    if (!confirm('Supprimer cette évaluation ?')) return;
    this.complianceService.deleteEvaluation(id).subscribe({
      next: () => { this.successMessage = 'Évaluation supprimée.'; this.loadEvaluations(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur suppression.'
    });
  }

  submitAddItem(): void {
    if (!this.selectedEvaluation || this.addItemForm.invalid) return;
    this.complianceService.addEvaluationItem(this.selectedEvaluation.id, this.addItemForm.value).subscribe({
      next: (item) => {
        this.evaluationItems.push(item);
        this.addItemForm.reset({ complianceLevel: 'FULLY_COMPLIANT' });
        this.successMessage = 'Item ajouté.';
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur ajout item.'
    });
  }

  deleteItem(itemId: string): void {
    if (!this.selectedEvaluation) return;
    if (!confirm('Supprimer cet item ?')) return;
    this.complianceService.deleteEvaluationItem(this.selectedEvaluation.id, itemId).subscribe({
      next: () => {
        this.evaluationItems = this.evaluationItems.filter(i => i.id !== itemId);
        this.successMessage = 'Item supprimé.';
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur suppression.'
    });
  }

  // ── Action Plan actions ──
  openCreateActionPlan(): void {
    this.createActionPlanForm.reset({ priority: 'MEDIUM', assigneeId: this.currentUserId });
    this.showCreateActionPlanModal = true;
  }

  openEditActionPlan(plan: ComplianceActionPlan): void {
    this.selectedActionPlan = plan;
    this.editActionPlanForm.patchValue({
      title:       plan.title,
      description: plan.description,
      priority:    plan.priority,
      assigneeId:  plan.assigneeId,
      dueDate:     plan.dueDate?.substring(0, 10)
    });
    this.showEditActionPlanModal = true;
  }

  submitCreateActionPlan(): void {
    if (this.createActionPlanForm.invalid) return;
    this.loading = true;
    this.complianceService.createActionPlan(this.createActionPlanForm.value).subscribe({
      next: () => {
        this.successMessage = 'Plan d\'action créé.';
        this.showCreateActionPlanModal = false;
        this.loading = false;
        this.loadActionPlans();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => { this.error = 'Erreur création.'; this.loading = false; }
    });
  }

  submitEditActionPlan(): void {
    if (!this.selectedActionPlan) return;
    this.loading = true;
    this.complianceService.updateActionPlan(this.selectedActionPlan.id, this.editActionPlanForm.value).subscribe({
      next: () => {
        this.successMessage = 'Plan d\'action modifié.';
        this.showEditActionPlanModal = false;
        this.loading = false;
        this.loadActionPlans();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => { this.error = 'Erreur modification.'; this.loading = false; }
    });
  }

  updateActionPlanStatus(id: string, status: string): void {
    this.complianceService.updateActionPlanStatus(id, status).subscribe({
      next: () => { this.successMessage = 'Statut mis à jour.'; this.loadActionPlans(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur mise à jour statut.'
    });
  }

  deleteActionPlan(id: string): void {
    if (!confirm('Supprimer ce plan d\'action ?')) return;
    this.complianceService.deleteActionPlan(id).subscribe({
      next: () => { this.successMessage = 'Plan supprimé.'; this.loadActionPlans(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur suppression.'
    });
  }

  getUserName(user: any): string {
    if (!user) return '—';
    return `${user.firstname} ${user.lastname}`;
  }

  getUserById(id: string): string {
    const u = this.users.find(u => u.id === id);
    return u ? `${u.firstname} ${u.lastname}` : id;
  }

  getFrameworkName(id: string): string {
    return this.frameworks.find(f => f.id === id)?.name ?? id;
  }

  getFrameworkStatusClass(status: string): string {
    switch (status) {
      case 'ACTIVE':     return 'badge-resolved';
      case 'DEPRECATED': return 'badge-default';
      case 'DRAFT':      return 'badge-open';
      default:           return 'badge-default';
    }
  }

  getEvaluationStatusClass(status: string): string {
    switch (status) {
      case 'COMPLETED':    return 'badge-resolved';
      case 'IN_PROGRESS':  return 'badge-progress';
      case 'PLANNED':      return 'badge-open';
      case 'CANCELLED':    return 'badge-default';
      default:             return 'badge-default';
    }
  }

  getComplianceLevelClass(level: string): string {
    switch (level) {
      case 'FULLY_COMPLIANT':    return 'badge-resolved';
      case 'PARTIALLY_COMPLIANT': return 'badge-medium';
      case 'NON_COMPLIANT':      return 'badge-critical';
      case 'NOT_APPLICABLE':     return 'badge-default';
      default:                   return 'badge-default';
    }
  }

  getActionPlanPriorityClass(priority: string): string {
    switch (priority) {
      case 'CRITICAL': return 'badge-critical';
      case 'HIGH':     return 'badge-high';
      case 'MEDIUM':   return 'badge-medium';
      case 'LOW':      return 'badge-low';
      default:         return 'badge-default';
    }
  }

  getActionPlanStatusClass(status: string): string {
    switch (status) {
      case 'COMPLETED':   return 'badge-resolved';
      case 'IN_PROGRESS': return 'badge-progress';
      case 'OPEN':        return 'badge-open';
      case 'CANCELLED':   return 'badge-default';
      default:            return 'badge-default';
    }
  }
}