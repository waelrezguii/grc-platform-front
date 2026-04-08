import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AssetService } from '../../core/services/asset.service';
import { UserService } from '../../core/services/user.service';
import { Asset, AssetCategory, AssetType, AssetIncident, LifecycleStatus } from '../../core/models/asset.model';
import { UserResponse } from '../../core/models/user.model';

@Component({
  selector: 'app-assets',
  templateUrl: './assets.component.html',
  styleUrls: ['./assets.component.scss']
})
export class AssetsComponent implements OnInit {

  assets: Asset[] = [];
  categories: AssetCategory[] = [];
  types: AssetType[] = [];
  users: UserResponse[] = [];

  loading = false;
  error = '';
  successMessage = '';

  showCreateModal = false;
  showEditModal = false;
  showHistoryModal = false;
  showIncidentsModal = false;
  showIncidentFormModal = false;

  selectedAsset: Asset | null = null;
  editingIncident: AssetIncident | null = null;
  history: any[] = [];
  incidents: AssetIncident[] = [];
  incidentsLoading = false;

  totalElements = 0;
  currentPage = 0;
  pageSize = 20;

  createForm!: FormGroup;
  editForm!: FormGroup;
  incidentForm!: FormGroup;

  lifecycleStatuses: LifecycleStatus[] = ['ACQUISITION', 'ACTIVE', 'MAINTENANCE', 'RETIRED', 'DECOMMISSIONED'];
  incidentSeverities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
  nextStatusMap: { [id: string]: LifecycleStatus[] } = {};

  constructor(
    private assetService: AssetService,
    private userService: UserService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initForms();
    this.loadAssets();
    this.loadCategories();
    this.loadTypes();
    this.loadUsers();
  }

  initForms(): void {
    this.createForm = this.fb.group({
      name:               ['', Validators.required],
      description:        [''],
      categoryId:         ['', Validators.required],
      typeId:             ['', Validators.required],
      ownerId:            ['', Validators.required],
      confidentiality:    [1, [Validators.required, Validators.min(1), Validators.max(4)]],
      integrity:          [1, [Validators.required, Validators.min(1), Validators.max(4)]],
      availability:       [1, [Validators.required, Validators.min(1), Validators.max(4)]],
      lifecycleStatus:    ['ACQUISITION'],
      acquisitionDate:    [''],
      endOfLifeDate:      [''],
      warrantyExpiryDate: [''],
      ipAddress:          [''],
      hostname:           ['']
    });

    this.editForm = this.fb.group({
      name:               [''],
      description:        [''],
      ownerId:            [''],
      confidentiality:    [1, [Validators.min(1), Validators.max(4)]],
      integrity:          [1, [Validators.min(1), Validators.max(4)]],
      availability:       [1, [Validators.min(1), Validators.max(4)]],
      lifecycleStatus:    [''],
      acquisitionDate:    [''],
      endOfLifeDate:      [''],
      warrantyExpiryDate: [''],
      ipAddress:          [''],
      hostname:           ['']
    });

    this.incidentForm = this.fb.group({
      title:       ['', Validators.required],
      description: [''],
      severity:    ['HIGH', Validators.required],
      occurredAt:  ['', Validators.required],
      resolvedAt:  ['']
    });
  }

  loadAssets(): void {
    this.loading = true;
    this.assetService.getAll(this.currentPage, this.pageSize).subscribe({
      next: (data) => {
        this.assets = data.content;
        this.totalElements = data.total_elements;
        this.loading = false;
        this.nextStatusMap = {};
        this.assets.forEach(a => {
          this.nextStatusMap[a.id] = this.computeNextStatuses(a.lifecycleStatus ?? a.lifecycle_status as LifecycleStatus ?? 'ACQUISITION');
        });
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

  loadUsers(): void {
    this.userService.getAll().subscribe({
      next: (data) => this.users = data,
      error: () => {}
    });
  }

  openCreate(): void {
    this.createForm.reset({
      confidentiality: 1, integrity: 1, availability: 1,
      categoryId: '', typeId: '', lifecycleStatus: 'ACQUISITION'
    });
    this.showCreateModal = true;
  }

  openEdit(asset: Asset): void {
    this.selectedAsset = asset;
    this.editForm.patchValue({
      name:               asset.name,
      description:        asset.description,
      ownerId:            asset.owner?.id ?? '',
      confidentiality:    asset.confidentiality,
      integrity:          asset.integrity,
      availability:       asset.availability,
      lifecycleStatus:    asset.lifecycleStatus || asset.lifecycle_status,
      acquisitionDate:    asset.acquisitionDate?.substring(0, 10) ?? '',
      endOfLifeDate:      asset.endOfLifeDate?.substring(0, 10) ?? '',
      warrantyExpiryDate: asset.warrantyExpiryDate?.substring(0, 10) ?? '',
      ipAddress:          asset.ipAddress ?? '',
      hostname:           asset.hostname ?? ''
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

  openIncidents(asset: Asset): void {
    this.selectedAsset = asset;
    this.incidentsLoading = true;
    this.assetService.getIncidents(asset.id).subscribe({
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

  openEditIncident(incident: AssetIncident): void {
    this.editingIncident = incident;
    this.incidentForm.patchValue({
      title:       incident.title,
      description: incident.description,
      severity:    incident.severity,
      occurredAt:  incident.occurredAt?.substring(0, 16) ?? '',
      resolvedAt:  incident.resolvedAt?.substring(0, 16) ?? ''
    });
    this.showIncidentFormModal = true;
  }

  submitIncident(): void {
    if (this.incidentForm.invalid || !this.selectedAsset) return;
    const f = this.incidentForm.value;
    const dto = {
      title:       f.title,
      description: f.description,
      severity:    f.severity,
      occurredAt:  f.occurredAt ? (f.occurredAt.length === 16 ? f.occurredAt + ':00' : f.occurredAt) : null,
      resolvedAt:  f.resolvedAt ? (f.resolvedAt.length === 16 ? f.resolvedAt + ':00' : f.resolvedAt) : null
    };
    const call$ = this.editingIncident
      ? this.assetService.updateIncident(this.selectedAsset.id, this.editingIncident.id, dto)
      : this.assetService.createIncident(this.selectedAsset.id, dto);
    call$.subscribe({
      next: () => {
        this.showIncidentFormModal = false;
        this.successMessage = this.editingIncident ? 'Incident modifié.' : 'Incident créé.';
        this.assetService.getIncidents(this.selectedAsset!.id).subscribe(d => this.incidents = d);
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur lors de la sauvegarde.'
    });
  }

  deleteIncident(incidentId: string): void {
    if (!confirm('Supprimer cet incident ?') || !this.selectedAsset) return;
    this.assetService.deleteIncident(this.selectedAsset.id, incidentId).subscribe({
      next: () => {
        this.incidents = this.incidents.filter(i => i.id !== incidentId);
        this.successMessage = 'Incident supprimé.';
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur suppression incident.'
    });
  }

  setLifecycle(asset: Asset, status: LifecycleStatus): void {
    if (!confirm(`Passer le statut à ${status} ?`)) return;
    this.assetService.lifecycle(asset.id, status).subscribe({
      next: () => {
        this.successMessage = `Statut mis à jour : ${status}`;
        this.loadAssets();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur mise à jour du statut.'
    });
  }

  private computeNextStatuses(status: LifecycleStatus | string): LifecycleStatus[] {
    switch (status) {
      case 'ACQUISITION':    return ['ACTIVE'];
      case 'ACTIVE':         return ['MAINTENANCE', 'RETIRED'];
      case 'MAINTENANCE':    return ['ACTIVE', 'RETIRED'];
      case 'RETIRED':        return ['DECOMMISSIONED'];
      default:               return [];
    }
  }

  submitCreate(): void {
    if (this.createForm.invalid) return;
    this.loading = true;
    const f = this.createForm.value;
    const isProcess = this.isProcessType;
    const payload: any = {
      name:               f.name,
      description:        f.description,
      categoryId:         f.categoryId,
      typeId:             f.typeId,
      ownerId:            f.ownerId,
      availability:       f.availability,
      lifecycleStatus:    f.lifecycleStatus,
      acquisitionDate:    f.acquisitionDate || null,
      endOfLifeDate:      f.endOfLifeDate || null,
      warrantyExpiryDate: f.warrantyExpiryDate || null
    };
    if (!isProcess) {
      payload.confidentiality = f.confidentiality;
      payload.integrity       = f.integrity;
    }
    if (this.isEquipmentType) {
      payload.ipAddress = f.ipAddress || null;
      payload.hostname  = f.hostname  || null;
    }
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

  /** True when the type selected in the create form is PROCESS */
  get isProcessType(): boolean {
    const typeId = this.createForm.get('typeId')?.value;
    if (!typeId) return false;
    return this.types.find(t => t.id === typeId)?.name?.toUpperCase() === 'PROCESS';
  }

  /** True when the type selected in the create form is EQUIPMENT */
  get isEquipmentType(): boolean {
    const typeId = this.createForm.get('typeId')?.value;
    if (!typeId) return false;
    return this.types.find(t => t.id === typeId)?.name?.toUpperCase() === 'EQUIPMENT';
  }

  /** True when the asset being edited is a PROCESS type */
  get isSelectedAssetProcess(): boolean {
    return this.selectedAsset?.type?.name?.toUpperCase() === 'PROCESS';
  }

  /** True when the asset being edited is an EQUIPMENT type */
  get isSelectedAssetEquipment(): boolean {
    return this.selectedAsset?.type?.name?.toUpperCase() === 'EQUIPMENT';
  }

  getCriticalityClass(score: number): string {
    if (score >= 4) return 'badge-critical';
    if (score >= 3) return 'badge-high';
    if (score >= 2) return 'badge-medium';
    return 'badge-low';
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'ACTIVE':         return 'badge-active';
      case 'MAINTENANCE':    return 'badge-maintenance';
      case 'RETIRED':        return 'badge-retired';
      case 'ACQUISITION':    return 'badge-progress';
      case 'DECOMMISSIONED': return 'badge-default';
      default:               return 'badge-default';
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
