import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ImpactEvaluationService } from '../../core/services/impact-evaluation.service';
import { VulnerabilityService } from '../../core/services/vulnerability.service';
import { RiskScenarioService } from '../../core/services/risk-scenario.service';
import { ImpactEvaluation, ImpactEvaluationHistory } from '../../core/models/impact-evaluation.model';
import { Vulnerability } from '../../core/models/vulnerability.model';
import { RiskScenario } from '../../core/models/risk-scenario.model';

@Component({
  selector: 'app-impact-evaluations',
  templateUrl: './impact-evaluations.component.html',
  styleUrls: ['./impact-evaluations.component.scss']
})
export class ImpactEvaluationsComponent implements OnInit {

  evaluations: ImpactEvaluation[] = [];
  vulnerabilities: Vulnerability[] = [];
  scenarios: RiskScenario[] = [];
  history: ImpactEvaluationHistory[] = [];

  loading = false;
  error = '';
  successMessage = '';

  showCreateModal = false;
  showEditModal = false;
  showHistoryModal = false;
  showOverride = false;

  selectedEval: ImpactEvaluation | null = null;

  totalElements = 0;
  currentPage = 0;
  pageSize = 20;

  createForm!: FormGroup;
  editForm!: FormGroup;

  exploitationContextOptions = [
    { value: 1, label: '1 — Faible' },
    { value: 2, label: '2 — Moyen' },
    { value: 3, label: '3 — Élevé' },
    { value: 4, label: '4 — Critique' }
  ];

  constructor(
    private evalService: ImpactEvaluationService,
    private vulnService: VulnerabilityService,
    private scenarioService: RiskScenarioService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initForms();
    this.loadEvaluations();
    this.loadVulnerabilities();
    this.loadScenarios();
  }

  initForms(): void {
    this.createForm = this.fb.group({
      vulnerabilityId:     ['', Validators.required],
      scenarioId:          ['', Validators.required],
      exploitationContext: [1, [Validators.required, Validators.min(1), Validators.max(4)]]
    });

    this.editForm = this.fb.group({
      exploitationContext:    [1, [Validators.required, Validators.min(1), Validators.max(4)]],
      overrideScore:         [null, [Validators.min(0), Validators.max(10)]],
      overrideJustification: ['']
    });
  }

  loadEvaluations(): void {
    this.loading = true;
    this.evalService.getAll(this.currentPage, this.pageSize).subscribe({
      next: (data) => {
        this.evaluations = data.content;
        this.totalElements = data.totalElements;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur lors du chargement des évaluations.';
        this.loading = false;
      }
    });
  }

  loadVulnerabilities(): void {
    this.vulnService.getAll(0, 200).subscribe({
      next: (data) => this.vulnerabilities = data.content,
      error: () => {}
    });
  }

  loadScenarios(): void {
    this.scenarioService.getAll(0, 200).subscribe({
      next: (data) => this.scenarios = data.content,
      error: () => {}
    });
  }

  openCreate(): void {
    this.createForm.reset({ exploitationContext: 1 });
    this.showCreateModal = true;
  }

  openEdit(ev: ImpactEvaluation): void {
    this.selectedEval = ev;
    this.showOverride = !!ev.overrideScore;
    this.editForm.patchValue({
      exploitationContext:    ev.exploitationContext,
      overrideScore:         ev.overrideScore ?? null,
      overrideJustification: ev.overrideJustification ?? ''
    });
    this.showEditModal = true;
  }

  openHistory(ev: ImpactEvaluation): void {
    this.selectedEval = ev;
    this.evalService.getHistory(ev.id).subscribe({
      next: (data) => {
        this.history = data;
        this.showHistoryModal = true;
      },
      error: () => this.error = 'Erreur lors du chargement de l\'historique.'
    });
  }

  submitCreate(): void {
    if (this.createForm.invalid) return;
    this.loading = true;
    this.evalService.create(this.createForm.value).subscribe({
      next: () => {
        this.successMessage = 'Évaluation créée avec succès.';
        this.showCreateModal = false;
        this.loading = false;
        this.loadEvaluations();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur lors de la création.';
        this.loading = false;
      }
    });
  }

  submitEdit(): void {
    if (!this.selectedEval || this.editForm.invalid) return;
    this.loading = true;
    const f = this.editForm.value;
    const dto: any = { exploitationContext: f.exploitationContext };
    if (this.showOverride && f.overrideScore != null) {
      dto.overrideScore = f.overrideScore;
      dto.overrideJustification = f.overrideJustification || '';
    } else if (!this.showOverride && this.selectedEval.overrideScore != null) {
      dto.overrideJustification = '';
    }
    this.evalService.update(this.selectedEval.id, dto).subscribe({
      next: () => {
        this.successMessage = 'Évaluation modifiée.';
        this.showEditModal = false;
        this.loading = false;
        this.loadEvaluations();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur lors de la modification.';
        this.loading = false;
      }
    });
  }

  deleteEval(id: string): void {
    if (!confirm('Supprimer cette évaluation d\'impact ?')) return;
    this.evalService.delete(id).subscribe({
      next: () => {
        this.successMessage = 'Évaluation supprimée.';
        this.evaluations = this.evaluations.filter(e => e.id !== id);
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur lors de la suppression.'
    });
  }

  getScoreClass(score: number | undefined): string {
    if (score == null) return 'badge-default';
    if (score >= 8) return 'badge-critical';
    if (score >= 6) return 'badge-high';
    if (score >= 4) return 'badge-medium';
    return 'badge-low';
  }

  getContextLabel(ctx: number): string {
    return this.exploitationContextOptions.find(o => o.value === ctx)?.label ?? String(ctx);
  }

  nextPage(): void {
    if ((this.currentPage + 1) * this.pageSize < this.totalElements) {
      this.currentPage++;
      this.loadEvaluations();
    }
  }

  prevPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadEvaluations();
    }
  }
}
