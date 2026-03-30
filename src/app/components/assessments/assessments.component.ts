import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AssessmentService } from '../../core/services/assessment.service';
import { AuthService } from '../../core/services/auth.service';
import { Assessment, Organisation, AppUser } from '../../core/models/assessment.model';

@Component({
  selector: 'app-assessments',
  templateUrl: './assessments.component.html',
  styleUrls: ['./assessments.component.scss']
})
export class AssessmentsComponent implements OnInit {

  assessments: Assessment[] = [];
  organisations: Organisation[] = [];
  users: AppUser[] = [];
  sortedUsers: AppUser[] = [];

  loading = false;
  error = '';
  successMessage = '';

  showCreateModal = false;
  showEditModal = false;
  selectedAssessment: Assessment | null = null;

  totalElements = 0;
  currentPage = 0;
  pageSize = 20;

  createForm!: FormGroup;
  editForm!: FormGroup;

  treatmentStrategies = ['REDUCE', 'ACCEPT', 'TRANSFER', 'AVOID'];

  currentUserId = '';

  constructor(
    private assessmentService: AssessmentService,
    private authService: AuthService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.currentUserId = this.authService.getCurrentUser()?.id ?? '';
    this.initForms();
    this.loadAssessments();
    this.loadOrganisations();
    this.loadUsers();
  }

  initForms(): void {
    this.createForm = this.fb.group({
      title:             ['', Validators.required],
      description:       [''],
      organisationId:    ['', Validators.required],
      startDate:         ['', Validators.required],
      endDate:           [''],
      riskOwnerId:       [this.currentUserId],
      treatmentStrategy: [''],
      treatmentNotes:    ['']
    });

    this.editForm = this.fb.group({
      title:             [''],
      description:       [''],
      startDate:         [''],
      endDate:           [''],
      treatmentStrategy: [''],
      treatmentNotes:    ['']
    });
  }

  loadAssessments(): void {
    this.loading = true;
    this.assessmentService.getAll(this.currentPage, this.pageSize).subscribe({
      next: (data) => {
        this.assessments = data.content;
        this.totalElements = data.totalElements;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur lors du chargement des appréciations.';
        this.loading = false;
      }
    });
  }

  loadOrganisations(): void {
    this.assessmentService.getOrganisations().subscribe({
      next: (data) => this.organisations = data,
      error: () => {}
    });
  }

  loadUsers(): void {
    this.assessmentService.getUsers().subscribe({
      next: (data) => {
        // Utilisateur connecté en premier, puis les autres
        const currentUser = data.find(u => u.id === this.currentUserId);
        const others = data.filter(u => u.id !== this.currentUserId);
        this.sortedUsers = currentUser ? [currentUser, ...others] : others;
      },
      error: () => {}
    });
  }

  getFullName(user: AppUser): string {
    return `${user.firstname} ${user.lastname}`;
  }

  getOrganisationName(id: string): string {
    return this.organisations.find(o => o.id === id)?.name ?? id;
  }

  getUserName(id: string): string {
    const user = this.sortedUsers.find(u => u.id === id);
    return user ? `${user.firstname} ${user.lastname}` : id;
  }

  openCreate(): void {
    this.createForm.reset({
      riskOwnerId: this.currentUserId,
      organisationId: '',
      treatmentStrategy: ''
    });
    this.showCreateModal = true;
  }

  openEdit(assessment: Assessment): void {
    this.selectedAssessment = assessment;
    this.editForm.patchValue({
      title:             assessment.title,
      description:       assessment.description,
      startDate:         assessment.startDate?.substring(0, 10),
      endDate:           assessment.endDate?.substring(0, 10),
      treatmentStrategy: assessment.treatmentStrategy,
      treatmentNotes:    assessment.treatmentNotes
    });
    this.showEditModal = true;
  }

  submitCreate(): void {
    if (this.createForm.invalid) return;
    this.loading = true;
    this.assessmentService.create(this.createForm.value).subscribe({
      next: () => {
        this.successMessage = 'Appréciation créée avec succès.';
        this.showCreateModal = false;
        this.loading = false;
        this.loadAssessments();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur lors de la création.';
        this.loading = false;
      }
    });
  }

  submitEdit(): void {
    if (!this.selectedAssessment) return;
    this.loading = true;
    this.assessmentService.update(this.selectedAssessment.id, this.editForm.value).subscribe({
      next: () => {
        this.successMessage = 'Appréciation modifiée.';
        this.showEditModal = false;
        this.loading = false;
        this.loadAssessments();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur modification.';
        this.loading = false;
      }
    });
  }

  submitAssessment(id: string): void {
    if (!confirm('Soumettre cette appréciation ?')) return;
    this.assessmentService.submit(id).subscribe({
      next: () => {
        this.successMessage = 'Appréciation soumise.';
        this.loadAssessments();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur soumission.'
    });
  }

  approveAssessment(id: string): void {
    if (!confirm('Approuver cette appréciation ?')) return;
    this.assessmentService.approve(id).subscribe({
      next: () => {
        this.successMessage = 'Appréciation approuvée.';
        this.loadAssessments();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur approbation.'
    });
  }

  deleteAssessment(id: string): void {
    if (!confirm('Supprimer cette appréciation ?')) return;
    this.assessmentService.delete(id).subscribe({
      next: () => {
        this.successMessage = 'Appréciation supprimée.';
        this.loadAssessments();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur suppression.'
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'APPROVED':    return 'badge-resolved';
      case 'SUBMITTED':   return 'badge-progress';
      case 'DRAFT':       return 'badge-open';
      case 'IN_PROGRESS': return 'badge-progress';
      default:            return 'badge-default';
    }
  }

  getStrategyClass(strategy: string): string {
    switch (strategy) {
      case 'REDUCE':   return 'badge-medium';
      case 'ACCEPT':   return 'badge-low';
      case 'TRANSFER': return 'badge-high';
      case 'AVOID':    return 'badge-critical';
      default:         return 'badge-default';
    }
  }
}