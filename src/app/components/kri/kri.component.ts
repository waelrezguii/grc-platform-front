import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { KriService } from '../../core/services/kri.service';
import { Kri, KriCategory, KriSummary } from '../../core/models/kri.model';

@Component({
  selector: 'app-kri',
  templateUrl: './kri.component.html',
  styleUrls: ['./kri.component.scss']
})
export class KriComponent implements OnInit {

  kris: Kri[] = [];
  breached: Kri[] = [];
  categories: KriCategory[] = [];
  summary: KriSummary = { NORMAL: 0, WARNING: 0, BREACH: 0 };
  history: any[] = [];

  loading = false;
  error = '';
  successMessage = '';

  showCreateModal = false;
  showEditModal = false;
  showUpdateValueModal = false;
  showHistoryModal = false;
  selectedKri: Kri | null = null;

  totalElements = 0;
  currentPage = 0;
  pageSize = 20;

  activeTab = 'all'; // 'all' | 'breached'

  createForm!: FormGroup;
  editForm!: FormGroup;
  valueForm!: FormGroup;

  thresholdDirections = ['ABOVE', 'BELOW'];
  linkedEntityTypes = ['ASSET', 'SCENARIO', 'VULNERABILITY', 'THREAT'];

  constructor(
    private kriService: KriService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initForms();
    this.loadAll();
  }

  initForms(): void {
    this.createForm = this.fb.group({
      name:               ['', Validators.required],
      description:        [''],
      categoryId:         [''],
      linkedEntityType:   [''],
      linkedEntityId:     [''],
      unit:               [''],
      currentValue:       [null],
      warningThreshold:   [null, Validators.required],
      breachThreshold:    [null, Validators.required],
      thresholdDirection: ['ABOVE', Validators.required]
    });

    this.editForm = this.fb.group({
      name:               [''],
      description:        [''],
      categoryId:         [''],
      unit:               [''],
      warningThreshold:   [null],
      breachThreshold:    [null],
      thresholdDirection: ['']
    });

    this.valueForm = this.fb.group({
      value: [null, Validators.required]
    });
  }

  loadAll(): void {
    this.loadKris();
    this.loadBreached();
    this.loadSummary();
    this.loadCategories();
  }

  loadKris(): void {
    this.loading = true;
    this.kriService.getAll(this.currentPage, this.pageSize).subscribe({
      next: (data) => {
        this.kris = data.content;
        this.totalElements = data.totalElements;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur chargement KRIs.';
        this.loading = false;
      }
    });
  }

  loadBreached(): void {
    this.kriService.getBreached().subscribe({
      next: (data) => this.breached = data,
      error: () => {}
    });
  }

  loadSummary(): void {
    this.kriService.getSummary().subscribe({
      next: (data) => this.summary = data as KriSummary,
      error: () => {}
    });
  }

  loadCategories(): void {
    this.kriService.getCategories().subscribe({
      next: (data) => this.categories = data,
      error: () => {}
    });
  }

  openCreate(): void {
    this.createForm.reset({ thresholdDirection: 'ABOVE' });
    this.showCreateModal = true;
  }

  openEdit(kri: Kri): void {
    this.selectedKri = kri;
    this.editForm.patchValue({
      name:               kri.name,
      description:        kri.description,
      categoryId:         kri.category?.id,
      unit:               kri.unit,
      warningThreshold:   kri.warningThreshold,
      breachThreshold:    kri.breachThreshold,
      thresholdDirection: kri.thresholdDirection
    });
    this.showEditModal = true;
  }

  openUpdateValue(kri: Kri): void {
    this.selectedKri = kri;
    this.valueForm.patchValue({ value: kri.currentValue });
    this.showUpdateValueModal = true;
  }

  openHistory(kri: Kri): void {
    this.selectedKri = kri;
    this.kriService.getHistory(kri.id).subscribe({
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
    this.kriService.create(this.createForm.value).subscribe({
      next: () => {
        this.successMessage = 'KRI créé avec succès.';
        this.showCreateModal = false;
        this.loading = false;
        this.loadAll();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur création.';
        this.loading = false;
      }
    });
  }

  submitEdit(): void {
    if (!this.selectedKri) return;
    this.loading = true;
    this.kriService.update(this.selectedKri.id, this.editForm.value).subscribe({
      next: () => {
        this.successMessage = 'KRI modifié.';
        this.showEditModal = false;
        this.loading = false;
        this.loadAll();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur modification.';
        this.loading = false;
      }
    });
  }

  submitUpdateValue(): void {
    if (!this.selectedKri || this.valueForm.invalid) return;
    this.loading = true;
    this.kriService.updateValue(this.selectedKri.id, this.valueForm.value.value).subscribe({
      next: () => {
        this.successMessage = 'Valeur mise à jour.';
        this.showUpdateValueModal = false;
        this.loading = false;
        this.loadAll();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur mise à jour valeur.';
        this.loading = false;
      }
    });
  }

  deleteKri(id: string): void {
    if (!confirm('Supprimer ce KRI ?')) return;
    this.kriService.delete(id).subscribe({
      next: () => {
        this.successMessage = 'KRI supprimé.';
        this.loadAll();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur suppression.'
    });
  }

  setTab(tab: string): void {
    this.activeTab = tab;
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'NORMAL':  return 'badge-resolved';
      case 'WARNING': return 'badge-medium';
      case 'BREACH':  return 'badge-critical';
      default:        return 'badge-default';
    }
  }

  getProgressColor(kri: Kri): string {
    switch (kri.status) {
      case 'BREACH':  return '#ff5252';
      case 'WARNING': return '#f2c80f';
      default:        return '#01b8aa';
    }
  }

  getProgressPct(kri: Kri): number {
    if (kri.currentValue == null || kri.breachThreshold == null) return 0;
    return Math.min(100, Math.round((kri.currentValue / kri.breachThreshold) * 100));
  }
}