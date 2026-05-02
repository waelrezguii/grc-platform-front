import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ArchiveRulesService } from '../../core/services/archive-rules.service';
import { ArchiveRule, ArchivableEntityType, TRIGGER_STATUSES } from '../../core/models/archive-rule.model';

@Component({
  selector: 'app-archive-rules',
  templateUrl: './archive-rules.component.html',
  styleUrls: ['./archive-rules.component.scss']
})
export class ArchiveRulesComponent implements OnInit {

  rules: ArchiveRule[] = [];
  loading = false;
  error = '';
  successMessage = '';

  showCreateModal = false;
  showEditModal = false;
  selectedRule: ArchiveRule | null = null;

  createForm!: FormGroup;
  editForm!: FormGroup;

  createTriggerStatuses: string[] = [];
  editTriggerStatuses: string[] = [];

  entityTypes: ArchivableEntityType[] = [
    'VULNERABILITY', 'RISK_SCENARIO', 'TREATMENT_PLAN', 'AUDIT_CAMPAIGN', 'COMPLIANCE_EVALUATION'
  ];

  constructor(
    private archiveRulesService: ArchiveRulesService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initForms();
    this.loadRules();
  }

  initForms(): void {
    this.createForm = this.fb.group({
      entityType:    ['', Validators.required],
      triggerStatus: ['', Validators.required],
      delayDays:     [30, [Validators.required, Validators.min(1)]],
      description:   [''],
      enabled:       [true]
    });

    this.editForm = this.fb.group({
      triggerStatus: ['', Validators.required],
      delayDays:     [30, [Validators.required, Validators.min(1)]],
      description:   [''],
      enabled:       [true]
    });

    this.createForm.get('entityType')?.valueChanges.subscribe(type => {
      this.createTriggerStatuses = type ? TRIGGER_STATUSES[type as ArchivableEntityType] : [];
      this.createForm.get('triggerStatus')?.setValue('');
    });
  }

  loadRules(): void {
    this.loading = true;
    this.archiveRulesService.getAll().subscribe({
      next: (data) => {
        this.rules = data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur lors du chargement des règles.';
        this.loading = false;
      }
    });
  }

  openCreate(): void {
    this.createForm.reset({ delayDays: 30, enabled: true });
    this.createTriggerStatuses = [];
    this.showCreateModal = true;
  }

  openEdit(rule: ArchiveRule): void {
    this.selectedRule = rule;
    this.editTriggerStatuses = TRIGGER_STATUSES[rule.entityType];
    this.editForm.patchValue({
      triggerStatus: rule.triggerStatus,
      delayDays:     rule.delayDays,
      description:   rule.description ?? '',
      enabled:       rule.enabled
    });
    this.showEditModal = true;
  }

  submitCreate(): void {
    if (this.createForm.invalid) return;
    this.loading = true;
    this.archiveRulesService.create(this.createForm.value).subscribe({
      next: () => {
        this.successMessage = 'Règle créée avec succès.';
        this.showCreateModal = false;
        this.loading = false;
        this.loadRules();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur lors de la création.';
        this.loading = false;
      }
    });
  }

  submitEdit(): void {
    if (!this.selectedRule || this.editForm.invalid) return;
    this.loading = true;
    this.archiveRulesService.update(this.selectedRule.id, this.editForm.value).subscribe({
      next: () => {
        this.successMessage = 'Règle modifiée.';
        this.showEditModal = false;
        this.loading = false;
        this.loadRules();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur lors de la modification.';
        this.loading = false;
      }
    });
  }

  runRule(rule: ArchiveRule): void {
    if (!confirm(`Exécuter la règle "${rule.entityType} / ${rule.triggerStatus}" maintenant ?`)) return;
    this.archiveRulesService.run(rule.id).subscribe({
      next: (updated) => {
        const count = updated.lastRunArchived ?? 0;
        this.successMessage = `Règle exécutée : ${count} enregistrement(s) archivé(s).`;
        this.loadRules();
        setTimeout(() => this.successMessage = '', 5000);
      },
      error: () => this.error = 'Erreur lors de l\'exécution de la règle.'
    });
  }

  deleteRule(rule: ArchiveRule): void {
    if (!confirm('Supprimer cette règle d\'archivage ?')) return;
    this.archiveRulesService.delete(rule.id).subscribe({
      next: () => {
        this.successMessage = 'Règle supprimée.';
        this.rules = this.rules.filter(r => r.id !== rule.id);
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur lors de la suppression.'
    });
  }

  getEntityTypeClass(type: string): string {
    switch (type) {
      case 'VULNERABILITY':         return 'badge-critical';
      case 'RISK_SCENARIO':         return 'badge-high';
      case 'TREATMENT_PLAN':        return 'badge-medium';
      case 'AUDIT_CAMPAIGN':        return 'badge-low';
      case 'COMPLIANCE_EVALUATION': return 'badge-default';
      default:                      return 'badge-default';
    }
  }
}
