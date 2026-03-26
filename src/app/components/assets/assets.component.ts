import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AssetService } from '../../core/services/asset.service';
import { Asset, AssetCategory, AssetType } from '../../core/models/asset.model';

@Component({
  selector: 'app-assets',
  templateUrl: './assets.component.html',
  styleUrls: ['./assets.component.scss']
})
export class AssetsComponent implements OnInit {

  assets: Asset[] = [];
  categories: AssetCategory[] = [];
  types: AssetType[] = [];

  loading = false;
  error = '';
  successMessage = '';

  showCreateModal = false;
  showEditModal = false;
  showHistoryModal = false;
  selectedAsset: Asset | null = null;
  history: any[] = [];

  totalElements = 0;
  currentPage = 0;
  pageSize = 20;

  createForm!: FormGroup;
  editForm!: FormGroup;

  constructor(
    private assetService: AssetService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initForms();
    this.loadAssets();
    this.loadCategories();
    this.loadTypes();
  }

  initForms(): void {
    this.createForm = this.fb.group({
      name:            ['', Validators.required],
      description:     [''],
      categoryId:      ['', Validators.required],
      typeId:          ['', Validators.required],
      confidentiality: [1, [Validators.required, Validators.min(1), Validators.max(4)]],
      integrity:       [1, [Validators.required, Validators.min(1), Validators.max(4)]],
      availability:    [1, [Validators.required, Validators.min(1), Validators.max(4)]],
    });

    this.editForm = this.fb.group({
      name:            [''],
      description:     [''],
      confidentiality: [1, [Validators.min(1), Validators.max(4)]],
      integrity:       [1, [Validators.min(1), Validators.max(4)]],
      availability:    [1, [Validators.min(1), Validators.max(4)]],
    });
  }

  loadAssets(): void {
    this.loading = true;
    this.assetService.getAll(this.currentPage, this.pageSize).subscribe({
      next: (data) => {
        this.assets = data.content;
        this.totalElements = data.total_elements;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur lors du chargement des actifs.';
        this.loading = false;
      }
    });
  }

  loadCategories(): void {
    this.assetService.getCategories().subscribe({
      next: (data) => this.categories = data,
      error: () => {}
    });
  }

  loadTypes(): void {
    this.assetService.getTypes().subscribe({
      next: (data) => this.types = data,
      error: () => {}
    });
  }

  openCreate(): void {
    this.createForm.reset({
      confidentiality: 1, integrity: 1, availability: 1,
      categoryId: '', typeId: ''
    });
    this.showCreateModal = true;
  }

  openEdit(asset: Asset): void {
    this.selectedAsset = asset;
    this.editForm.patchValue({
      name:            asset.name,
      description:     asset.description,
      confidentiality: asset.confidentiality,
      integrity:       asset.integrity,
      availability:    asset.availability
    });
    this.showEditModal = true;
  }

  openHistory(asset: Asset): void {
    this.selectedAsset = asset;
    this.assetService.getHistory(asset.id).subscribe({
      next: (data) => {
        this.history = data;
        this.showHistoryModal = true;
      }
    });
  }

  submitCreate(): void {
    if (this.createForm.invalid) return;
    this.loading = true;
    const f = this.createForm.value;
    const payload = {
      name:            f.name,
      description:     f.description,
      category_id:     f.categoryId,
      type_id:         f.typeId,
      confidentiality: f.confidentiality,
      integrity:       f.integrity,
      availability:    f.availability
    };
    this.assetService.create(payload).subscribe({
      next: () => {
        this.successMessage = 'Actif créé avec succès.';
        this.showCreateModal = false;
        this.loading = false;
        this.loadAssets();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur lors de la création.';
        this.loading = false;
      }
    });
  }

  submitEdit(): void {
    if (!this.selectedAsset) return;
    this.loading = true;
    this.assetService.update(this.selectedAsset.id, this.editForm.value).subscribe({
      next: () => {
        this.successMessage = 'Actif modifié avec succès.';
        this.showEditModal = false;
        this.loading = false;
        this.loadAssets();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur lors de la modification.';
        this.loading = false;
      }
    });
  }

  deleteAsset(id: string): void {
    if (!confirm('Supprimer cet actif ?')) return;
    this.assetService.delete(id).subscribe({
      next: () => {
        this.successMessage = 'Actif supprimé.';
        this.loadAssets();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur lors de la suppression.'
    });
  }

  getCriticalityClass(score: number): string {
    if (score >= 4) return 'badge-critical';
    if (score >= 3) return 'badge-high';
    if (score >= 2) return 'badge-medium';
    return 'badge-low';
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'ACTIVE':      return 'badge-active';
      case 'MAINTENANCE': return 'badge-maintenance';
      case 'RETIRED':     return 'badge-retired';
      default:            return 'badge-default';
    }
  }
}