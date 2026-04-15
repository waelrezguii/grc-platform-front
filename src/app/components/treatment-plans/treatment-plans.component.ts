import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TreatmentPlanService } from '../../core/services/treatment-plan.service';
import { RiskScenarioService } from '../../core/services/risk-scenario.service';
import { TreatmentPlan, TreatmentAction } from '../../core/models/treatment-plan.model';
import { RiskScenario } from '../../core/models/risk-scenario.model';

@Component({
  selector: 'app-treatment-plans',
  templateUrl: './treatment-plans.component.html',
  styleUrls: ['./treatment-plans.component.scss']
})
export class TreatmentPlansComponent implements OnInit {

  plans: TreatmentPlan[] = [];
  scenarios: RiskScenario[] = [];
  actions: TreatmentAction[] = [];

  loading = false;
  error = '';
  successMessage = '';

  showCreateModal = false;
  showEditModal = false;
  showActionsModal = false;
  showAddActionModal = false;
  showEffectivenessModal = false;
  selectedEffectiveness: number | null = null;

  selectedPlan: TreatmentPlan | null = null;

  totalElements = 0;
  currentPage = 0;
  pageSize = 20;

  createForm!: FormGroup;
  editForm!: FormGroup;
  actionForm!: FormGroup;

  treatmentStrategies = ['REDUCE', 'ACCEPT', 'TRANSFER', 'AVOID'];
  priorities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
  treatmentEffectivenessOptions = [
    { value: 1, label: '1 - Efficace' },
    { value: 2, label: '2 - Insuffisant' },
    { value: 3, label: '3 - Inexistant' }
  ];

  constructor(
    private planService: TreatmentPlanService,
    private scenarioService: RiskScenarioService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initForms();
    this.loadPlans();
    this.loadScenarios();
  }

  initForms(): void {
    this.createForm = this.fb.group({
      title:                  ['', Validators.required],
      description:            [''],
      scenarioId:             ['', Validators.required],
      assessmentId:           [''],
      treatmentStrategy:      ['REDUCE', Validators.required],
      dueDate:                [''],
      estimatedBudget:        [null],
      progressPct:            [0, [Validators.min(0), Validators.max(100)]],
      treatmentEffectiveness: [null]
    });

    this.editForm = this.fb.group({
      title:                  [''],
      description:            [''],
      treatmentStrategy:      [''],
      dueDate:                [''],
      estimatedBudget:        [null],
      progressPct:            [0, [Validators.min(0), Validators.max(100)]],
      treatmentEffectiveness: [null]
    });

    this.actionForm = this.fb.group({
      title:       ['', Validators.required],
      description: [''],
      priority:    ['MEDIUM'],
      assigneeId:  [''],
      dueDate:     [''],
      notes:       ['']
    });
  }

  loadPlans(): void {
    this.loading = true;
    this.planService.getAll(this.currentPage, this.pageSize).subscribe({
      next: (data) => {
        this.plans = data.content;
        this.totalElements = data.totalElements;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur chargement plans de traitement.';
        this.loading = false;
      }
    });
  }

  loadScenarios(): void {
    this.scenarioService.getAll(0, 100).subscribe({
      next: (data) => this.scenarios = data.content,
      error: () => {}
    });
  }

  openCreate(): void {
    this.createForm.reset({ treatmentStrategy: 'REDUCE', progressPct: 0 });
    this.showCreateModal = true;
  }

  openEdit(plan: TreatmentPlan): void {
    this.selectedPlan = plan;
    this.editForm.patchValue({
      title:                  plan.title,
      description:            plan.description,
      treatmentStrategy:      plan.treatmentStrategy,
      dueDate:                plan.dueDate?.substring(0, 10),
      estimatedBudget:        plan.estimatedBudget,
      progressPct:            plan.progressPct,
      treatmentEffectiveness: plan.treatmentEffectiveness ?? null
    });
    this.showEditModal = true;
  }

  openActions(plan: TreatmentPlan): void {
    this.selectedPlan = plan;
    this.planService.getActions(plan.id).subscribe({
      next: (data) => {
        this.actions = data;
        this.showActionsModal = true;
      },
      error: () => this.error = 'Erreur chargement actions.'
    });
  }

  submitCreate(): void {
    if (this.createForm.invalid) return;
    this.loading = true;
    this.planService.create(this.createForm.value).subscribe({
      next: () => {
        this.successMessage = 'Plan de traitement créé.';
        this.showCreateModal = false;
        this.loading = false;
        this.loadPlans();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur création.';
        this.loading = false;
      }
    });
  }

  submitEdit(): void {
    if (!this.selectedPlan) return;
    this.loading = true;
    this.planService.update(this.selectedPlan.id, this.editForm.value).subscribe({
      next: () => {
        this.successMessage = 'Plan modifié.';
        this.showEditModal = false;
        this.loading = false;
        this.loadPlans();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur modification.';
        this.loading = false;
      }
    });
  }

  submitAction(): void {
    if (!this.selectedPlan || this.actionForm.invalid) return;
    this.planService.addAction(this.selectedPlan.id, this.actionForm.value).subscribe({
      next: (action) => {
        this.actions.push(action);
        this.actionForm.reset({ priority: 'MEDIUM' });
        this.showAddActionModal = false;
        this.successMessage = 'Action ajoutée.';
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur ajout action.'
    });
  }

  deleteAction(actionId: string): void {
    if (!this.selectedPlan) return;
    if (!confirm('Supprimer cette action ?')) return;
    this.planService.deleteAction(this.selectedPlan.id, actionId).subscribe({
      next: () => {
        this.actions = this.actions.filter(a => a.id !== actionId);
        this.successMessage = 'Action supprimée.';
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur suppression action.'
    });
  }

  deletePlan(id: string): void {
    if (!confirm('Supprimer ce plan ?')) return;
    this.planService.delete(id).subscribe({
      next: () => {
        this.successMessage = 'Plan supprimé.';
        this.loadPlans();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur suppression.'
    });
  }

  getScenarioName(id: string): string {
    return this.scenarios.find(s => s.id === id)?.name ?? id;
  }

  getStrategyClass(strategy: string): string {
    switch (strategy) {
      case 'REDUCE':   return 'badge-medium';
      case 'ACCEPT':   return 'badge-low';
      case 'TRANSFER': return 'badge-high';
      case 'AVOID':    return 'badge-critical';
      default:         return 'badge-default';
    }
  }

    getStatusClass(status: string): string {
     switch (status) {
     case 'APPROVED':     return 'badge-accepted';
     case 'IN_PROGRESS':  return 'badge-progress';
     case 'COMPLETED':    return 'badge-resolved';
     case 'CANCELLED':    return 'badge-default';
     case 'DRAFT':        return 'badge-open';
     default:             return 'badge-default';
  }
}

  getPriorityClass(priority: string): string {
    switch (priority) {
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

  openEffectiveness(plan: TreatmentPlan): void {
    this.selectedPlan = plan;
    this.selectedEffectiveness = plan.treatmentEffectiveness ?? null;
    this.showEffectivenessModal = true;
  }

  submitEffectiveness(): void {
    if (!this.selectedPlan) return;
    this.planService.update(this.selectedPlan.id, { treatmentEffectiveness: this.selectedEffectiveness }).subscribe({
      next: () => {
        this.successMessage = 'Efficacité mise à jour.';
        this.showEffectivenessModal = false;
        this.loadPlans();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur mise à jour efficacité.'
    });
  }

  getTreatmentEffectivenessLabel(value: number | undefined): string {
    switch (value) {
      case 1: return 'Efficace';
      case 2: return 'Insuffisant';
      case 3: return 'Inexistant';
      default: return '—';
    }
  }
  approvePlan(id: string): void {
  if (!confirm('Approuver ce plan ?')) return;
  this.planService.approve(id).subscribe({
    next: () => {
      this.successMessage = 'Plan approuvé.';
      this.loadPlans();
      setTimeout(() => this.successMessage = '', 3000);
    },
    error: () => this.error = 'Erreur approbation.'
  });
}

startPlan(id: string): void {
  if (!confirm('Démarrer ce plan ?')) return;
  this.planService.start(id).subscribe({
    next: () => {
      this.successMessage = 'Plan démarré.';
      this.loadPlans();
      setTimeout(() => this.successMessage = '', 3000);
    },
    error: () => this.error = 'Erreur démarrage.'
  });
}
completePlan(id: string): void {
  if (!confirm('Marquer ce plan comme terminé ?')) return;
  this.planService.complete(id).subscribe({
    next: () => {
      this.successMessage = 'Plan terminé.';
      this.loadPlans();
      setTimeout(() => this.successMessage = '', 3000);
    },
    error: () => this.error = 'Erreur completion.'
  });
}

cancelPlan(id: string): void {
  if (!confirm('Annuler ce plan ?')) return;
  this.planService.cancel(id).subscribe({
    next: () => {
      this.successMessage = 'Plan annulé.';
      this.loadPlans();
      setTimeout(() => this.successMessage = '', 3000);
    },
    error: () => this.error = 'Erreur annulation.'
  });
}
completeAction(actionId: string): void {
  if (!this.selectedPlan) return;
  if (!confirm('Terminer cette action ?')) return;
  this.planService.completeAction(this.selectedPlan.id, actionId).subscribe({
    next: (updated) => {
      const idx = this.actions.findIndex(a => a.id === actionId);
      if (idx !== -1) this.actions[idx] = updated;
      this.successMessage = 'Action terminée.';
      setTimeout(() => this.successMessage = '', 3000);
    },
    error: () => this.error = 'Erreur completion action.'
  });
}

cancelAction(actionId: string): void {
  if (!this.selectedPlan) return;
  if (!confirm('Annuler cette action ?')) return;
  this.planService.cancelAction(this.selectedPlan.id, actionId).subscribe({
    next: (updated) => {
      const idx = this.actions.findIndex(a => a.id === actionId);
      if (idx !== -1) this.actions[idx] = updated;
      this.successMessage = 'Action annulée.';
      setTimeout(() => this.successMessage = '', 3000);
    },
    error: () => this.error = 'Erreur annulation action.'
  });
}
}