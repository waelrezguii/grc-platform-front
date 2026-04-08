import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ThreatService } from '../../core/services/threat.service';
import { AssetService } from '../../core/services/asset.service';
import { VulnerabilityService } from '../../core/services/vulnerability.service';
import { Threat } from '../../core/models/threat.model';
import { Asset } from '../../core/models/asset.model';
import { Vulnerability } from '../../core/models/vulnerability.model';

@Component({
  selector: 'app-threats',
  templateUrl: './threats.component.html',
  styleUrls: ['./threats.component.scss']
})
export class ThreatsComponent implements OnInit {

  threats: Threat[] = [];
  assets: Asset[] = [];
  vulnerabilities: Vulnerability[] = [];

  loading = false;
  error = '';
  successMessage = '';

  showCreateModal = false;
  showEditModal = false;
  showReviewModal = false;
  showDetailModal = false;

  selectedThreat: Threat | null = null;

  totalElements = 0;
  currentPage = 0;
  pageSize = 20;

  createForm!: FormGroup;
  editForm!: FormGroup;
  reviewForm!: FormGroup;

  origins    = ['INTERNAL', 'EXTERNAL', 'BOTH'];
  frequencies = ['RARE', 'UNLIKELY', 'POSSIBLE', 'PROBABLE', 'ALMOST_CERTAIN'];
  severities  = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
  types       = ['MALWARE', 'PHISHING', 'DDOS', 'INSIDER', 'PHYSICAL', 'SOCIAL_ENGINEERING', 'OTHER'];

  constructor(
    private threatService: ThreatService,
    private assetService: AssetService,
    private vulnService: VulnerabilityService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initForms();
    this.loadThreats();
    this.loadAssets();
    this.loadVulnerabilities();
  }

  initForms(): void {
    this.createForm = this.fb.group({
      name:               ['', Validators.required],
      description:        [''],
      type:               [''],
      origin:             ['EXTERNAL', Validators.required],
      frequency:          ['POSSIBLE', Validators.required],
      severity:           ['HIGH', Validators.required],
      vectors:            [''],
      aggravatingFactors: [''],
      motivation:         [''],
      objectives:         [''],
      assetIds:           [[]],
      vulnerabilityIds:   [[]]
    });

    this.editForm = this.fb.group({
      name:               [''],
      description:        [''],
      type:               [''],
      origin:             [''],
      frequency:          [''],
      severity:           [''],
      vectors:            [''],
      aggravatingFactors: [''],
      motivation:         [''],
      objectives:         [''],
      assetIds:           [[]],
      vulnerabilityIds:   [[]]
    });

    this.reviewForm = this.fb.group({
      notes:         ['', Validators.required],
      nextReviewDue: ['']
    });
  }

  loadThreats(): void {
    this.loading = true;
    this.threatService.getAll(this.currentPage, this.pageSize).subscribe({
      next: (data) => {
        this.threats = data.content;
        this.totalElements = data.totalElements;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur lors du chargement des menaces.';
        this.loading = false;
      }
    });
  }

  loadAssets(): void {
    this.assetService.getAll(0, 200).subscribe({
      next: (data) => this.assets = data.content,
      error: () => {}
    });
  }

  loadVulnerabilities(): void {
    this.vulnService.getAll(0, 200).subscribe({
      next: (data) => this.vulnerabilities = data.content,
      error: () => {}
    });
  }

  openCreate(): void {
    this.createForm.reset({
      origin: 'EXTERNAL', frequency: 'POSSIBLE', severity: 'HIGH',
      assetIds: [], vulnerabilityIds: []
    });
    this.showCreateModal = true;
  }

  openEdit(threat: Threat): void {
    this.selectedThreat = threat;
    this.editForm.patchValue({
      name:               threat.name,
      description:        threat.description,
      type:               threat.type,
      origin:             threat.origin,
      frequency:          threat.frequency,
      severity:           threat.severity,
      vectors:            threat.vectors,
      aggravatingFactors: threat.aggravatingFactors,
      motivation:         threat.motivation ?? '',
      objectives:         threat.objectives ?? '',
      assetIds:           (threat.assets ?? []).map(a => a.id),
      vulnerabilityIds:   (threat.vulnerabilities ?? []).map(v => v.id)
    });
    this.showEditModal = true;
  }

  openReview(threat: Threat): void {
    this.selectedThreat = threat;
    this.reviewForm.reset();
    this.showReviewModal = true;
  }

  openDetail(threat: Threat): void {
    this.selectedThreat = threat;
    this.showDetailModal = true;
  }

  submitCreate(): void {
    if (this.createForm.invalid) return;
    this.loading = true;
    this.threatService.create(this.createForm.value).subscribe({
      next: () => {
        this.successMessage = 'Menace créée avec succès.';
        this.showCreateModal = false;
        this.loading = false;
        this.loadThreats();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur lors de la création.';
        this.loading = false;
      }
    });
  }

  submitEdit(): void {
    if (!this.selectedThreat) return;
    this.loading = true;
    this.threatService.update(this.selectedThreat.id, this.editForm.value).subscribe({
      next: () => {
        this.successMessage = 'Menace modifiée.';
        this.showEditModal = false;
        this.loading = false;
        this.loadThreats();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur modification.';
        this.loading = false;
      }
    });
  }

  submitReview(): void {
    if (!this.selectedThreat || this.reviewForm.invalid) return;
    this.loading = true;
    this.threatService.review(this.selectedThreat.id, this.reviewForm.value).subscribe({
      next: () => {
        this.successMessage = 'Revue enregistrée.';
        this.showReviewModal = false;
        this.loading = false;
        this.loadThreats();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur lors de la revue.';
        this.loading = false;
      }
    });
  }

  validate(id: string): void {
    if (!confirm('Valider cette menace ?')) return;
    this.threatService.validate(id).subscribe({
      next: () => {
        this.successMessage = 'Menace validée.';
        this.loadThreats();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur validation.'
    });
  }

  deleteThreat(id: string): void {
    if (!confirm('Supprimer cette menace ?')) return;
    this.threatService.delete(id).subscribe({
      next: () => {
        this.successMessage = 'Menace supprimée.';
        this.loadThreats();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur suppression.'
    });
  }

  isOverdue(dateStr: string | undefined): boolean {
    if (!dateStr) return false;
    return new Date(dateStr) < new Date();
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

  getFrequencyClass(frequency: string): string {
    switch (frequency) {
      case 'ALMOST_CERTAIN': return 'badge-critical';
      case 'PROBABLE':       return 'badge-high';
      case 'POSSIBLE':       return 'badge-medium';
      case 'UNLIKELY':       return 'badge-low';
      case 'RARE':           return 'badge-low';
      default:               return 'badge-default';
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'VALIDATED': return 'badge-resolved';
      case 'DRAFT':     return 'badge-open';
      default:          return 'badge-default';
    }
  }
}
