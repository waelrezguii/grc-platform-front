import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RiskScenarioService } from '../../core/services/risk-scenario.service';
import { AssetService } from '../../core/services/asset.service';
import { ThreatService } from '../../core/services/threat.service';
import { VulnerabilityService } from '../../core/services/vulnerability.service';
import { ArchiveRulesService } from '../../core/services/archive-rules.service';
import { AuthService } from '../../core/services/auth.service';
import { RiskScenario, ScenarioIncident } from '../../core/models/risk-scenario.model';
import { Asset } from '../../core/models/asset.model';
import { Threat } from '../../core/models/threat.model';
import { Vulnerability } from '../../core/models/vulnerability.model';

@Component({
  selector: 'app-risk-scenarios',
  templateUrl: './risk-scenarios.component.html',
  styleUrls: ['./risk-scenarios.component.scss']
})
export class RiskScenariosComponent implements OnInit {

  scenarios: RiskScenario[] = [];
  assets: Asset[] = [];
  threats: Threat[] = [];
  vulnerabilities: Vulnerability[] = [];

  loading = false;
  error = '';
  successMessage = '';

  showCreateModal = false;
  showEditModal = false;
  showReviewModal = false;
  showIncidentsModal = false;
  showIncidentFormModal = false;
  showHistoryModal = false;
  showSnapshotModal = false;

  selectedScenario: RiskScenario | null = null;
  editingIncident: ScenarioIncident | null = null;
  incidents: ScenarioIncident[] = [];
  incidentsLoading = false;
  history: any[] = [];
  snapshotData: any = null;

  showArchived = false;
  totalElements = 0;
  currentPage = 0;
  pageSize = 20;

  createForm!: FormGroup;
  editForm!: FormGroup;
  reviewForm!: FormGroup;
  incidentForm!: FormGroup;

  scaleValues = [1, 2, 3, 4, 5];
  controlEvaluations = [
    { value: 1, label: '1 - Efficace' },
    { value: 2, label: '2 - Insuffisant' },
    { value: 3, label: '3 - Inexistant' }
  ];
  incidentSeverities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
  regulatoryExposures = [
    { value: 1, label: '1 - Faible' },
    { value: 2, label: '2 - Moyen' },
    { value: 3, label: '3 - Élevé' },
    { value: 4, label: '4 - Critique' }
  ];

  get isSuperAdmin(): boolean { return this.authService.isSuperAdmin(); }

  constructor(
    private scenarioService: RiskScenarioService,
    private assetService: AssetService,
    private threatService: ThreatService,
    private vulnService: VulnerabilityService,
    private archiveRulesService: ArchiveRulesService,
    public authService: AuthService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initForms();
    this.loadScenarios();
    this.loadAssets();
    this.loadThreats();
    this.loadVulnerabilities();
  }

  initForms(): void {
    this.createForm = this.fb.group({
      name:                  ['', Validators.required],
      description:           [''],
      assetId:               ['', Validators.required],
      threatId:              ['', Validators.required],
      vulnerabilityId:       ['', Validators.required],
      likelihood:            [3, [Validators.required, Validators.min(1), Validators.max(5)]],
      impact:                [3, [Validators.required, Validators.min(1), Validators.max(5)]],
      controlEvaluation:     [2, [Validators.required, Validators.min(1), Validators.max(3)]],
      impactJustification:   [''],
      lessonsLearned:        [''],
      regulatoryExposure:    [null]
    });

    this.editForm = this.fb.group({
      name:                  [''],
      description:           [''],
      likelihood:            [1, [Validators.min(1), Validators.max(5)]],
      impact:                [1, [Validators.min(1), Validators.max(5)]],
      controlEvaluation:     [null, [Validators.min(1), Validators.max(3)]],
      impactJustification:   [''],
      lessonsLearned:        [''],
      regulatoryExposure:    [null]
    });

    this.reviewForm = this.fb.group({
      notes:         ['', Validators.required],
      nextReviewDue: ['']
    });

    this.incidentForm = this.fb.group({
      title:        ['', Validators.required],
      description:  [''],
      severity:     ['HIGH', Validators.required],
      occurredAt:   ['', Validators.required],
      resolvedAt:   [''],
      actualImpact: ['']
    });
  }

  loadScenarios(): void {
    this.loading = true;
    this.scenarioService.getAll(this.currentPage, this.pageSize, this.showArchived).subscribe({
      next: (data) => {
        this.scenarios = data.content;
        this.totalElements = data.totalElements;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur chargement scénarios.';
        this.loading = false;
      }
    });
  }

  loadAssets(): void {
    this.assetService.getAll(0, 100).subscribe({
      next: (data) => this.assets = data.content
    });
  }

  loadThreats(): void {
    this.threatService.getAll(0, 100).subscribe({
      next: (data) => this.threats = data.content
    });
  }

  loadVulnerabilities(): void {
    this.vulnService.getAll(0, 100).subscribe({
      next: (data) => this.vulnerabilities = data.content
    });
  }

  toggleArchived(): void {
    this.showArchived = !this.showArchived;
    this.currentPage = 0;
    this.loadScenarios();
  }

  openCreate(): void {
    this.createForm.reset({
      likelihood: 3, impact: 3, controlEvaluation: 2
    });
    this.showCreateModal = true;
  }

  openEdit(scenario: RiskScenario): void {
    this.selectedScenario = scenario;
    this.editForm.patchValue({
      name:                scenario.name,
      description:         scenario.description,
      likelihood:          scenario.likelihood,
      impact:              scenario.impact,
      controlEvaluation:   scenario.controlEvaluation ?? null,
      impactJustification: scenario.impactJustification ?? '',
      lessonsLearned:      scenario.lessonsLearned ?? '',
      regulatoryExposure:  scenario.regulatoryExposure ?? null
    });
    this.showEditModal = true;
  }

  openReview(scenario: RiskScenario): void {
    this.selectedScenario = scenario;
    this.reviewForm.reset();
    this.showReviewModal = true;
  }

  openIncidents(scenario: RiskScenario): void {
    this.selectedScenario = scenario;
    this.incidentsLoading = true;
    this.scenarioService.getIncidents(scenario.id).subscribe({
      next: (data) => {
        this.incidents = data;
        this.incidentsLoading = false;
        this.showIncidentsModal = true;
      },
      error: () => {
        this.error = 'Erreur chargement incidents.';
        this.incidentsLoading = false;
      }
    });
  }

  openCreateIncident(): void {
    this.editingIncident = null;
    this.incidentForm.reset({ severity: 'HIGH' });
    this.showIncidentFormModal = true;
  }

  openEditIncident(incident: ScenarioIncident): void {
    this.editingIncident = incident;
    this.incidentForm.patchValue({
      title:        incident.title,
      description:  incident.description,
      severity:     incident.severity,
      occurredAt:   incident.occurredAt?.substring(0, 16) ?? '',
      resolvedAt:   incident.resolvedAt?.substring(0, 16) ?? '',
      actualImpact: incident.actualImpact ?? ''
    });
    this.showIncidentFormModal = true;
  }

  submitIncident(): void {
    if (this.incidentForm.invalid || !this.selectedScenario) return;
    const f = this.incidentForm.value;
    const dto = {
      title:        f.title,
      description:  f.description,
      severity:     f.severity,
      occurredAt:   f.occurredAt ? (f.occurredAt.length === 16 ? f.occurredAt + ':00' : f.occurredAt) : null,
      resolvedAt:   f.resolvedAt ? (f.resolvedAt.length === 16 ? f.resolvedAt + ':00' : f.resolvedAt) : null,
      actualImpact: f.actualImpact || null
    };
    const call$ = this.editingIncident
      ? this.scenarioService.updateIncident(this.selectedScenario.id, this.editingIncident.id, dto)
      : this.scenarioService.createIncident(this.selectedScenario.id, dto);
    call$.subscribe({
      next: () => {
        this.showIncidentFormModal = false;
        this.successMessage = this.editingIncident ? 'Incident modifié.' : 'Incident créé.';
        this.scenarioService.getIncidents(this.selectedScenario!.id).subscribe(d => this.incidents = d);
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur lors de la sauvegarde de l\'incident.'
    });
  }

  deleteIncident(incidentId: string): void {
    if (!confirm('Supprimer cet incident ?') || !this.selectedScenario) return;
    this.scenarioService.deleteIncident(this.selectedScenario.id, incidentId).subscribe({
      next: () => {
        this.incidents = this.incidents.filter(i => i.id !== incidentId);
        this.successMessage = 'Incident supprimé.';
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur suppression incident.'
    });
  }

  openHistory(scenario: RiskScenario): void {
    this.selectedScenario = scenario;
    this.loading = true;
    this.scenarioService.getHistory(scenario.id).subscribe({
      next: (data) => {
        this.history = data;
        this.loading = false;
        this.showHistoryModal = true;
      },
      error: () => {
        this.history = [];
        this.loading = false;
        this.showHistoryModal = true;
      }
    });
  }

  viewSnapshot(historyId: string): void {
    if (!this.selectedScenario) return;
    this.scenarioService.getHistoryVersion(this.selectedScenario.id, historyId).subscribe({
      next: (data) => {
        this.snapshotData = data;
        this.showSnapshotModal = true;
      },
      error: () => this.error = 'Erreur chargement snapshot.'
    });
  }

  submitCreate(): void {
    if (this.createForm.invalid) return;
    this.loading = true;
    this.scenarioService.create(this.createForm.value).subscribe({
      next: () => {
        this.successMessage = 'Scénario créé avec succès.';
        this.showCreateModal = false;
        this.loading = false;
        this.loadScenarios();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur création.';
        this.loading = false;
      }
    });
  }

  submitEdit(): void {
    if (!this.selectedScenario) return;
    this.loading = true;
    this.scenarioService.update(this.selectedScenario.id, this.editForm.value).subscribe({
      next: () => {
        this.successMessage = 'Scénario modifié.';
        this.showEditModal = false;
        this.loading = false;
        this.loadScenarios();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur modification.';
        this.loading = false;
      }
    });
  }

  submitReview(): void {
    if (!this.selectedScenario || this.reviewForm.invalid) return;
    this.loading = true;
    this.scenarioService.review(this.selectedScenario.id, this.reviewForm.value).subscribe({
      next: () => {
        this.successMessage = 'Revue enregistrée.';
        this.showReviewModal = false;
        this.loading = false;
        this.loadScenarios();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur lors de la revue.';
        this.loading = false;
      }
    });
  }

  submitScenario(id: string): void {
    if (!confirm('Soumettre ce scénario pour validation ?')) return;
    this.scenarioService.submit(id).subscribe({
      next: () => {
        this.successMessage = 'Scénario soumis.';
        this.loadScenarios();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur soumission.'
    });
  }

  validateScenario(id: string): void {
    if (!confirm('Valider ce scénario ?')) return;
    this.scenarioService.validate(id).subscribe({
      next: () => {
        this.successMessage = 'Scénario validé.';
        this.loadScenarios();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (err) => {
        const code = err?.error?.code ?? '';
        const msg  = err?.error?.message ?? 'Erreur validation.';
        this.error = code ? `[${code}] ${msg}` : msg;
      }
    });
  }

  deleteScenario(id: string): void {
    if (!confirm('Supprimer ce scénario ?')) return;
    this.scenarioService.delete(id).subscribe({
      next: () => {
        this.successMessage = 'Scénario supprimé.';
        this.loadScenarios();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur suppression.'
    });
  }

  unarchiveScenario(id: string): void {
    if (!confirm('Restaurer ce scénario depuis les archives ?')) return;
    this.archiveRulesService.unarchive({ entityType: 'RISK_SCENARIO', entityId: id }).subscribe({
      next: () => {
        this.successMessage = 'Scénario désarchivé.';
        this.loadScenarios();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (err) => {
        if (err.status === 400) this.error = 'Enregistrement non archivé.';
        else if (err.status === 404) this.error = 'Enregistrement introuvable.';
        else this.error = 'Erreur lors du désarchivage.';
      }
    });
  }

  isOverdue(dateStr: string | undefined): boolean {
    if (!dateStr) return false;
    return new Date(dateStr) < new Date();
  }

  getAssetName(id: string): string {
    return this.assets.find(a => a.id === id)?.name ?? id;
  }

  getThreatName(id: string): string {
    return this.threats.find(t => t.id === id)?.name ?? id;
  }

  getVulnTitle(id: string): string {
    return this.vulnerabilities.find(v => v.id === id)?.title ?? id;
  }

  getPriorityLevelClass(level: string): string {
    switch (level) {
      case 'CRITICAL': return 'badge-critical';
      case 'HIGH':     return 'badge-high';
      case 'MEDIUM':   return 'badge-medium';
      case 'LOW':      return 'badge-low';
      default:         return 'badge-default';
    }
  }

  getRiskScoreClass(score: number): string {
    if (score >= 20) return 'badge-critical';
    if (score >= 13) return 'badge-high';
    if (score >= 7)  return 'badge-medium';
    return 'badge-low';
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'VALIDATED':    return 'badge-resolved';
      case 'UNDER_REVIEW': return 'badge-progress';
      case 'DRAFT':        return 'badge-open';
      default:             return 'badge-default';
    }
  }

  getSeverityClass(severity: string): string {
    switch (severity) {
      case 'CRITICAL': return 'badge-critical';
      case 'HIGH':     return 'badge-high';
      case 'MEDIUM':   return 'badge-medium';
      case 'LOW':      return 'badge-low';
      default:         return 'badge-default';
    }
  }
}
