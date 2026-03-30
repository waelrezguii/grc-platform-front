import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ThreatService } from '../../core/services/threat.service';
import { Threat } from '../../core/models/threat.model';

@Component({
  selector: 'app-threats',
  templateUrl: './threats.component.html',
  styleUrls: ['./threats.component.scss']
})
export class ThreatsComponent implements OnInit {

  threats: Threat[] = [];
  loading = false;
  error = '';
  successMessage = '';

  showCreateModal = false;
  showEditModal = false;
  selectedThreat: Threat | null = null;

  totalElements = 0;
  currentPage = 0;
  pageSize = 20;

  createForm!: FormGroup;
  editForm!: FormGroup;

  origins    = ['INTERNAL', 'EXTERNAL', 'BOTH'];
  frequencies = ['RARE', 'UNLIKELY', 'POSSIBLE', 'PROBABLE', 'ALMOST_CERTAIN'];
  severities  = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
  types       = ['MALWARE', 'PHISHING', 'DDOS', 'INSIDER', 'PHYSICAL', 'SOCIAL_ENGINEERING', 'OTHER'];

  constructor(
    private threatService: ThreatService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initForms();
    this.loadThreats();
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
      aggravatingFactors: ['']
    });

    this.editForm = this.fb.group({
      name:               [''],
      description:        [''],
      type:               [''],
      origin:             [''],
      frequency:          [''],
      severity:           [''],
      vectors:            [''],
      aggravatingFactors: ['']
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

  openCreate(): void {
    this.createForm.reset({
      origin: 'EXTERNAL',
      frequency: 'POSSIBLE',
      severity: 'HIGH'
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
      aggravatingFactors: threat.aggravatingFactors
    });
    this.showEditModal = true;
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