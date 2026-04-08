import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { PriorityConfigService } from '../../core/services/priority-config.service';
import {
  ScenarioPriorityConfig,
  ScenarioPriorityConfigRequest,
  PriorityConfigHistory
} from '../../core/models/priority-config.model';

function weightsSumValidator(group: AbstractControl) {
  const l = +group.get('likelihoodWeight')?.value || 0;
  const i = +group.get('impactWeight')?.value || 0;
  const r = +group.get('regulatoryExposureWeight')?.value || 0;
  const c = +group.get('cvssWeight')?.value || 0;
  const sum = Math.round((l + i + r + c) * 100) / 100;
  return sum === 1.0 ? null : { weightSum: { actual: sum } };
}

@Component({
  selector: 'app-priority-config',
  templateUrl: './priority-config.component.html',
  styleUrls: ['./priority-config.component.scss']
})
export class PriorityConfigComponent implements OnInit {

  configs: ScenarioPriorityConfig[] = [];
  totalElements = 0;
  loading = false;
  error = '';
  success = '';

  // modals
  showFormModal = false;
  showHistoryModal = false;
  editingConfig: ScenarioPriorityConfig | null = null;
  historyConfig: ScenarioPriorityConfig | null = null;
  history: PriorityConfigHistory[] = [];
  historyLoading = false;

  form: FormGroup;

  constructor(
    private svc: PriorityConfigService,
    private fb: FormBuilder
  ) {
    this.form = this.fb.group({
      name:                     ['', Validators.required],
      description:              [''],
      likelihoodWeight:         [0.25, [Validators.required, Validators.min(0), Validators.max(1)]],
      impactWeight:             [0.25, [Validators.required, Validators.min(0), Validators.max(1)]],
      regulatoryExposureWeight: [0.25, [Validators.required, Validators.min(0), Validators.max(1)]],
      cvssWeight:               [0.25, [Validators.required, Validators.min(0), Validators.max(1)]],
      alertThreshold:           [75,   [Validators.required, Validators.min(0), Validators.max(100)]]
    }, { validators: weightsSumValidator });
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.svc.getAll().subscribe({
      next: (page) => { this.configs = page.content; this.totalElements = page.totalElements; this.loading = false; },
      error: (err) => { this.error = err.error?.message || 'Failed to load configurations.'; this.loading = false; }
    });
  }

  // ── Computed sum for live display ────────────────────────────────
  get weightSum(): number {
    const v = this.form.value;
    return Math.round(((+v.likelihoodWeight || 0) + (+v.impactWeight || 0) +
      (+v.regulatoryExposureWeight || 0) + (+v.cvssWeight || 0)) * 100) / 100;
  }

  // ── Create ───────────────────────────────────────────────────────
  openCreate(): void {
    this.editingConfig = null;
    this.form.reset({
      name: '', description: '',
      likelihoodWeight: 0.25, impactWeight: 0.25,
      regulatoryExposureWeight: 0.25, cvssWeight: 0.25,
      alertThreshold: 75
    });
    this.showFormModal = true;
    this.error = '';
    this.success = '';
  }

  // ── Edit ─────────────────────────────────────────────────────────
  openEdit(cfg: ScenarioPriorityConfig): void {
    this.editingConfig = cfg;
    this.form.patchValue({
      name:                     cfg.name,
      description:              cfg.description || '',
      likelihoodWeight:         cfg.likelihoodWeight,
      impactWeight:             cfg.impactWeight,
      regulatoryExposureWeight: cfg.regulatoryExposureWeight,
      cvssWeight:               cfg.cvssWeight,
      alertThreshold:           cfg.alertThreshold
    });
    this.showFormModal = true;
    this.error = '';
    this.success = '';
  }

  closeFormModal(): void {
    this.showFormModal = false;
    this.editingConfig = null;
  }

  submitForm(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    const dto: ScenarioPriorityConfigRequest = this.form.value;

    const req$ = this.editingConfig
      ? this.svc.update(this.editingConfig.id, dto)
      : this.svc.create(dto);

    req$.subscribe({
      next: () => {
        this.success = this.editingConfig ? 'Configuration updated.' : 'Configuration created.';
        this.showFormModal = false;
        this.load();
      },
      error: (err) => { this.error = err.error?.message || 'Save failed.'; this.loading = false; }
    });
  }

  // ── Activate ─────────────────────────────────────────────────────
  activate(cfg: ScenarioPriorityConfig): void {
    if (!confirm(`Activate "${cfg.name}"? This will recalculate priority scores for all risk scenarios.`)) return;
    this.svc.activate(cfg.id).subscribe({
      next: () => { this.success = `"${cfg.name}" activated. Scenario scores are being recalculated.`; this.load(); },
      error: (err) => { this.error = err.error?.message || 'Activation failed.'; }
    });
  }

  // ── Delete ───────────────────────────────────────────────────────
  delete(cfg: ScenarioPriorityConfig): void {
    if (!confirm(`Delete configuration "${cfg.name}"?`)) return;
    this.svc.delete(cfg.id).subscribe({
      next: () => { this.success = 'Configuration deleted.'; this.load(); },
      error: (err) => { this.error = err.error?.message || 'Delete failed.'; }
    });
  }

  // ── History ──────────────────────────────────────────────────────
  openHistory(cfg: ScenarioPriorityConfig): void {
    this.historyConfig = cfg;
    this.history = [];
    this.historyLoading = true;
    this.showHistoryModal = true;
    this.svc.getHistory(cfg.id).subscribe({
      next: (h) => { this.history = h; this.historyLoading = false; },
      error: () => { this.historyLoading = false; }
    });
  }

  closeHistory(): void {
    this.showHistoryModal = false;
    this.historyConfig = null;
  }

  clearMessages(): void { this.error = ''; this.success = ''; }
}
