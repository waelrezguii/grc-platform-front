import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ControlService } from '../../core/services/control.service';
import { AssetService } from '../../core/services/asset.service';
import { RiskScenarioService } from '../../core/services/risk-scenario.service';
import { Control, ControlCategory, ControlType } from '../../core/models/control.model';
import { Asset } from '../../core/models/asset.model';
import { RiskScenario } from '../../core/models/risk-scenario.model';

@Component({
  selector: 'app-controls',
  templateUrl: './controls.component.html',
  styleUrls: ['./controls.component.scss']
})
export class ControlsComponent implements OnInit {

  controls: Control[] = [];
  assets: Asset[] = [];
  scenarios: RiskScenario[] = [];
  categories: ControlCategory[] = [];
  types: ControlType[] = [];
  history: any[] = [];

  loading = false;
  error = '';
  successMessage = '';

  showCreateModal = false;
  showEditModal = false;
  showReviewModal = false;
  showHistoryModal = false;
  selectedControl: Control | null = null;

  totalElements = 0;
  currentPage = 0;
  pageSize = 20;

  createForm!: FormGroup;
  editForm!: FormGroup;
  reviewForm!: FormGroup;

  effectivenessOptions = [
  'INEFFECTIVE', 'PARTIAL', 'LARGELY_EFFECTIVE', 'FULLY_EFFECTIVE'
];
  statusOptions = [
    'PLANNED', 'IMPLEMENTED', 'UNDER_REVIEW', 'RETIRED'
  ];

  constructor(
    private controlService: ControlService,
    private assetService: AssetService,
    private scenarioService: RiskScenarioService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initForms();
    this.loadControls();
    this.loadAssets();
    this.loadScenarios();
    this.loadCategories();
    this.loadTypes();
  }

  initForms(): void {
    this.createForm = this.fb.group({
      title:               ['', Validators.required],
      description:         [''],
      isoReference:        [''],
      categoryId:          [''],
      typeId:              [''],
      effectiveness: ['FULLY_EFFECTIVE'],
      assetId:             [''],
      scenarioId:          [''],
      nextReviewDate:      [''],
      implementationNotes: [''],
      evidenceUrl:         ['']
    });

    this.editForm = this.fb.group({
      title:               [''],
      description:         [''],
      isoReference:        [''],
      categoryId:          [''],
      typeId:              [''],
      effectiveness:       [''],
      nextReviewDate:      [''],
      implementationNotes: [''],
      evidenceUrl:         ['']
    });

    this.reviewForm = this.fb.group({
      effectiveness: ['FULLY_EFFECTIVE', Validators.required],
      status:              ['IMPLEMENTED', Validators.required],
      nextReviewDate:      [''],
      implementationNotes: [''],
      evidenceUrl:         ['']
    });
  }

  loadControls(): void {
    this.loading = true;
    this.controlService.getAll(this.currentPage, this.pageSize).subscribe({
      next: (data) => {
        this.controls = data.content;
        this.totalElements = data.totalElements;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur chargement contrôles.';
        this.loading = false;
      }
    });
  }

  loadAssets(): void {
    this.assetService.getAll(0, 100).subscribe({
      next: (data) => this.assets = data.content,
      error: () => {}
    });
  }

  loadScenarios(): void {
    this.scenarioService.getAll(0, 100).subscribe({
      next: (data) => this.scenarios = data.content,
      error: () => {}
    });
  }

  loadCategories(): void {
    this.controlService.getCategories().subscribe({
      next: (data) => this.categories = data,
      error: () => {}
    });
  }

  loadTypes(): void {
    this.controlService.getTypes().subscribe({
      next: (data) => this.types = data,
      error: () => {}
    });
  }

  openCreate(): void {
    this.createForm.reset({ effectiveness: 'EFFECTIVE' });
    this.showCreateModal = true;
  }

  openEdit(control: Control): void {
    this.selectedControl = control;
    this.editForm.patchValue({
      title:               control.title,
      description:         control.description,
      isoReference:        control.isoReference,
      categoryId:          control.category?.id,
      typeId:              control.type?.id,
      effectiveness:       control.effectiveness,
      nextReviewDate:      control.nextReviewDate?.substring(0, 10),
      implementationNotes: control.implementationNotes,
      evidenceUrl:         control.evidenceUrl
    });
    this.showEditModal = true;
  }

  openReview(control: Control): void {
    this.selectedControl = control;
    this.reviewForm.reset({
      effectiveness: control.effectiveness || 'EFFECTIVE',
      status: 'IMPLEMENTED'
    });
    this.showReviewModal = true;
  }

  openHistory(control: Control): void {
    this.selectedControl = control;
    this.controlService.getHistory(control.id).subscribe({
      next: (data) => {
        this.history = data;
        this.showHistoryModal = true;
      },
      error: () => this.error = 'Erreur chargement historique.'
    });
  }

  submitCreate(): void {
    if (this.createForm.invalid) return;
    this.loading = true;
    this.controlService.create(this.createForm.value).subscribe({
      next: () => {
        this.successMessage = 'Contrôle créé avec succès.';
        this.showCreateModal = false;
        this.loading = false;
        this.loadControls();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur lors de la création.';
        this.loading = false;
      }
    });
  }

  submitEdit(): void {
    if (!this.selectedControl) return;
    this.loading = true;
    this.controlService.update(this.selectedControl.id, this.editForm.value).subscribe({
      next: () => {
        this.successMessage = 'Contrôle modifié.';
        this.showEditModal = false;
        this.loading = false;
        this.loadControls();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur modification.';
        this.loading = false;
      }
    });
  }

  submitReview(): void {
    if (!this.selectedControl || this.reviewForm.invalid) return;
    this.loading = true;
    this.controlService.review(this.selectedControl.id, this.reviewForm.value).subscribe({
      next: () => {
        this.successMessage = 'Contrôle révisé.';
        this.showReviewModal = false;
        this.loading = false;
        this.loadControls();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur révision.';
        this.loading = false;
      }
    });
  }

  implementControl(id: string): void {
    if (!confirm('Marquer ce contrôle comme implémenté ?')) return;
    this.controlService.implement(id).subscribe({
      next: () => {
        this.successMessage = 'Contrôle implémenté.';
        this.loadControls();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur implémentation.'
    });
  }

  retireControl(id: string): void {
    if (!confirm('Retirer ce contrôle ?')) return;
    this.controlService.retire(id).subscribe({
      next: () => {
        this.successMessage = 'Contrôle retiré.';
        this.loadControls();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur retrait.'
    });
  }

  deleteControl(id: string): void {
    if (!confirm('Supprimer ce contrôle ?')) return;
    this.controlService.delete(id).subscribe({
      next: () => {
        this.successMessage = 'Contrôle supprimé.';
        this.loadControls();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur suppression.'
    });
  }

  getAssetName(id: string): string {
    return this.assets.find(a => a.id === id)?.name ?? '—';
  }

  getScenarioName(id: string): string {
    return this.scenarios.find(s => s.id === id)?.name ?? '—';
  }

  getEffectivenessClass(e: string): string {
  switch (e) {
    case 'FULLY_EFFECTIVE':   return 'badge-resolved';
    case 'LARGELY_EFFECTIVE': return 'badge-low';
    case 'PARTIAL':           return 'badge-medium';
    case 'INEFFECTIVE':       return 'badge-critical';
    default:                  return 'badge-default';
  }
}

  getStatusClass(status: string): string {
    switch (status) {
      case 'IMPLEMENTED':  return 'badge-resolved';
      case 'PLANNED':      return 'badge-progress';
      case 'UNDER_REVIEW': return 'badge-medium';
      case 'RETIRED':      return 'badge-default';
      default:             return 'badge-default';
    }
  }
}