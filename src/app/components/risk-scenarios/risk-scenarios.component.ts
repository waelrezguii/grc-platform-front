import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RiskScenarioService } from '../../core/services/risk-scenario.service';
import { AssetService } from '../../core/services/asset.service';
import { ThreatService } from '../../core/services/threat.service';
import { VulnerabilityService } from '../../core/services/vulnerability.service';
import { RiskScenario } from '../../core/models/risk-scenario.model';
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
  selectedScenario: RiskScenario | null = null;

  totalElements = 0;
  currentPage = 0;
  pageSize = 20;

  createForm!: FormGroup;
  editForm!: FormGroup;

  scaleValues = [1, 2, 3, 4, 5];

  constructor(
    private scenarioService: RiskScenarioService,
    private assetService: AssetService,
    private threatService: ThreatService,
    private vulnService: VulnerabilityService,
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
      name:                ['', Validators.required],
      description:         [''],
      assetId:             ['', Validators.required],
      threatId:            ['', Validators.required],
      vulnerabilityId:     ['', Validators.required],
      likelihood:          [3, [Validators.required, Validators.min(1), Validators.max(5)]],
      impact:              [3, [Validators.required, Validators.min(1), Validators.max(5)]],
      residualLikelihood:  [2, [Validators.required, Validators.min(1), Validators.max(5)]],
      residualImpact:      [2, [Validators.required, Validators.min(1), Validators.max(5)]]
    });

    this.editForm = this.fb.group({
      name:                [''],
      description:         [''],
      likelihood:          [1, [Validators.min(1), Validators.max(5)]],
      impact:              [1, [Validators.min(1), Validators.max(5)]],
      residualLikelihood:  [1, [Validators.min(1), Validators.max(5)]],
      residualImpact:      [1, [Validators.min(1), Validators.max(5)]]
    });
  }

  loadScenarios(): void {
    this.loading = true;
    this.scenarioService.getAll(this.currentPage, this.pageSize).subscribe({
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

  openCreate(): void {
    this.createForm.reset({
      likelihood: 3, impact: 3,
      residualLikelihood: 2, residualImpact: 2
    });
    this.showCreateModal = true;
  }

  openEdit(scenario: RiskScenario): void {
    this.selectedScenario = scenario;
    this.editForm.patchValue({
      name:               scenario.name,
      description:        scenario.description,
      likelihood:         scenario.likelihood,
      impact:             scenario.impact,
      residualLikelihood: scenario.residualLikelihood,
      residualImpact:     scenario.residualImpact
    });
    this.showEditModal = true;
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
      error: () => this.error = 'Erreur validation.'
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

  getAssetName(id: string): string {
    return this.assets.find(a => a.id === id)?.name ?? id;
  }

  getThreatName(id: string): string {
    return this.threats.find(t => t.id === id)?.name ?? id;
  }

  getVulnTitle(id: string): string {
    return this.vulnerabilities.find(v => v.id === id)?.title ?? id;
  }

  getRiskScoreClass(score: number): string {
    if (score >= 20) return 'badge-critical';
    if (score >= 12) return 'badge-high';
    if (score >= 6)  return 'badge-medium';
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
}