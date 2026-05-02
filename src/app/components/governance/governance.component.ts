import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { GovernanceService } from '../../core/services/governance.service';
import { AuthService } from '../../core/services/auth.service';
import {
  GovernancePolicy, GovernanceDocument, GovernanceResponsibility
} from '../../core/models/governance.model';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-governance',
  templateUrl: './governance.component.html',
  styleUrls: ['./governance.component.scss']
})
export class GovernanceComponent implements OnInit {

  readonly apiUrl = environment.apiUrl;
  activeTab = 'policies';

  // Policies
  policies: GovernancePolicy[] = [];
  policyTypes: any[] = [];
  totalPolicies = 0;

  // Documents
  documents: GovernanceDocument[] = [];
  documentTypes: any[] = [];
  totalDocuments = 0;
  selectedFile: File | null = null;

  // Responsibilities
  responsibilities: GovernanceResponsibility[] = [];
  users: any[] = [];
  totalResponsibilities = 0;

  loading = false;
  error = '';
  successMessage = '';

  // Modals
  showCreatePolicyModal = false;
  showEditPolicyModal = false;
  showCreateDocumentModal = false;
  showEditDocumentModal = false;
  showCreateResponsibilityModal = false;
  showEditResponsibilityModal = false;

  selectedPolicy: GovernancePolicy | null = null;
  selectedDocument: GovernanceDocument | null = null;
  selectedResponsibility: GovernanceResponsibility | null = null;

  createPolicyForm!: FormGroup;
  editPolicyForm!: FormGroup;
  createDocumentForm!: FormGroup;
  editDocumentForm!: FormGroup;
  createResponsibilityForm!: FormGroup;
  editResponsibilityForm!: FormGroup;

  policyStatuses = ['DRAFT', 'UNDER_REVIEW', 'APPROVED', 'DEPRECATED'];
  documentStatuses = ['DRAFT', 'PUBLISHED', 'ARCHIVED', 'OBSOLETE'];
  responsibilityStatuses = ['ACTIVE', 'INACTIVE', 'PENDING'];

  currentUserId = '';

  constructor(
    private governanceService: GovernanceService,
    private authService: AuthService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.currentUserId = this.authService.getCurrentUser()?.id ?? '';
    this.initForms();
    this.loadPolicies();
    this.loadDocuments();
    this.loadResponsibilities();
    this.loadPolicyTypes();
    this.loadDocumentTypes();
    this.loadUsers();
  }

  initForms(): void {
    this.createPolicyForm = this.fb.group({
      title:         ['', Validators.required],
      description:   [''],
      policyTypeId:  [''],
      version:       ['1.0'],
      effectiveDate: [''],
      expiryDate:    ['']
    });

    this.editPolicyForm = this.fb.group({
      title:         [''],
      description:   [''],
      policyTypeId:  [''],
      version:       [''],
      effectiveDate: [''],
      expiryDate:    ['']
    });

    this.createDocumentForm = this.fb.group({
      title:          ['', Validators.required],
      description:    [''],
      documentTypeId: [''],
      version:        ['1.0'],
      linkedPolicyId: ['']
    });

    this.editDocumentForm = this.fb.group({
      title:          [''],
      description:    [''],
      documentTypeId: [''],
      version:        [''],
      fileUrl:        [''],
      linkedPolicyId: ['']
    });

    this.createResponsibilityForm = this.fb.group({
      title:                 ['', Validators.required],
      description:           [''],
      responsibilityTypeId:  [''],
      assigneeId:            ['', Validators.required],
      scope:                 [''],
      startDate:             [''],
      endDate:               ['']
    });

    this.editResponsibilityForm = this.fb.group({
      title:       [''],
      description: [''],
      scope:       [''],
      startDate:   [''],
      endDate:     ['']
    });
  }

  setTab(tab: string): void { this.activeTab = tab; }

  // ── Load ──
  loadPolicies(): void {
    this.loading = true;
    this.governanceService.getPolicies().subscribe({
      next: (d) => { this.policies = d.content; this.totalPolicies = d.totalElements; this.loading = false; },
      error: () => { this.error = 'Erreur chargement politiques.'; this.loading = false; }
    });
  }

  loadDocuments(): void {
    this.governanceService.getDocuments().subscribe({
      next: (d) => { this.documents = d.content; this.totalDocuments = d.totalElements; },
      error: () => {}
    });
  }

  loadResponsibilities(): void {
    this.governanceService.getResponsibilities().subscribe({
      next: (d) => { this.responsibilities = d.content; this.totalResponsibilities = d.totalElements; },
      error: () => {}
    });
  }

  loadPolicyTypes(): void {
    this.governanceService.getPolicyTypes().subscribe({
      next: (d) => this.policyTypes = d, error: () => {}
    });
  }

  loadDocumentTypes(): void {
    this.governanceService.getDocumentTypes().subscribe({
      next: (d) => this.documentTypes = d, error: () => {}
    });
  }

  loadUsers(): void {
    this.governanceService.getUsers().subscribe({
      next: (data) => {
        const current = data.find(u => u.id === this.currentUserId);
        const others = data.filter(u => u.id !== this.currentUserId);
        this.users = current ? [current, ...others] : others;
      },
      error: () => {}
    });
  }

  // ── Policy actions ──
  openCreatePolicy(): void {
    this.createPolicyForm.reset({ version: '1.0' });
    this.showCreatePolicyModal = true;
  }

  openEditPolicy(policy: GovernancePolicy): void {
    this.selectedPolicy = policy;
    this.editPolicyForm.patchValue({
      title:         policy.title,
      description:   policy.description,
      policyTypeId:  policy.policyType?.id,
      version:       policy.version,
      effectiveDate: policy.effectiveDate?.substring(0, 10),
      expiryDate:    policy.expiryDate?.substring(0, 10)
    });
    this.showEditPolicyModal = true;
  }

  submitCreatePolicy(): void {
    if (this.createPolicyForm.invalid) return;
    this.loading = true;
    this.governanceService.createPolicy(this.createPolicyForm.value).subscribe({
      next: () => {
        this.successMessage = 'Politique créée.';
        this.showCreatePolicyModal = false;
        this.loading = false;
        this.loadPolicies();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => { this.error = 'Erreur création.'; this.loading = false; }
    });
  }

  submitEditPolicy(): void {
    if (!this.selectedPolicy) return;
    this.loading = true;
    this.governanceService.updatePolicy(this.selectedPolicy.id, this.editPolicyForm.value).subscribe({
      next: () => {
        this.successMessage = 'Politique modifiée.';
        this.showEditPolicyModal = false;
        this.loading = false;
        this.loadPolicies();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => { this.error = 'Erreur modification.'; this.loading = false; }
    });
  }

  submitPolicy(id: string): void {
    if (!confirm('Soumettre cette politique ?')) return;
    this.governanceService.submitPolicy(id).subscribe({
      next: () => { this.successMessage = 'Politique soumise.'; this.loadPolicies(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur soumission.'
    });
  }

  approvePolicy(id: string): void {
    if (!confirm('Approuver cette politique ?')) return;
    this.governanceService.approvePolicy(id).subscribe({
      next: () => { this.successMessage = 'Politique approuvée.'; this.loadPolicies(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur approbation.'
    });
  }

  deprecatePolicy(id: string): void {
    if (!confirm('Déprécier cette politique ?')) return;
    this.governanceService.deprecatePolicy(id).subscribe({
      next: () => { this.successMessage = 'Politique dépréciée.'; this.loadPolicies(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur.'
    });
  }

  deletePolicy(id: string): void {
    if (!confirm('Supprimer cette politique ?')) return;
    this.governanceService.deletePolicy(id).subscribe({
      next: () => { this.successMessage = 'Politique supprimée.'; this.loadPolicies(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur suppression.'
    });
  }

  // ── Document actions ──
  onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0] || null;
  }

  openCreateDocument(): void {
    this.createDocumentForm.reset({ version: '1.0' });
    this.selectedFile = null;
    this.showCreateDocumentModal = true;
  }

  openEditDocument(doc: GovernanceDocument): void {
    this.selectedDocument = doc;
    this.editDocumentForm.patchValue({
      title:          doc.title,
      description:    doc.description,
      documentTypeId: doc.documentType?.id,
      version:        doc.version,
      fileUrl:        doc.fileUrl,
      linkedPolicyId: doc.linkedPolicyId
    });
    this.showEditDocumentModal = true;
  }

  submitCreateDocument(): void {
    if (this.createDocumentForm.invalid) return;
    this.loading = true;
    this.governanceService.createDocument(this.createDocumentForm.value).subscribe({
      next: (doc) => {
        if (this.selectedFile) {
          this.governanceService.uploadDocumentFile(doc.id, this.selectedFile).subscribe({
            next: () => {
              this.successMessage = 'Document créé avec fichier.';
              this.showCreateDocumentModal = false;
              this.selectedFile = null;
              this.loading = false;
              this.loadDocuments();
              setTimeout(() => this.successMessage = '', 3000);
            },
            error: () => {
              this.successMessage = 'Document créé (erreur upload fichier).';
              this.showCreateDocumentModal = false;
              this.loading = false;
              this.loadDocuments();
            }
          });
        } else {
          this.successMessage = 'Document créé.';
          this.showCreateDocumentModal = false;
          this.loading = false;
          this.loadDocuments();
          setTimeout(() => this.successMessage = '', 3000);
        }
      },
      error: () => { this.error = 'Erreur création.'; this.loading = false; }
    });
  }

  submitEditDocument(): void {
    if (!this.selectedDocument) return;
    this.loading = true;
    this.governanceService.updateDocument(this.selectedDocument.id, this.editDocumentForm.value).subscribe({
      next: () => {
        this.successMessage = 'Document modifié.';
        this.showEditDocumentModal = false;
        this.loading = false;
        this.loadDocuments();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => { this.error = 'Erreur modification.'; this.loading = false; }
    });
  }

  publishDocument(id: string): void {
    if (!confirm('Publier ce document ?')) return;
    this.governanceService.publishDocument(id).subscribe({
      next: () => { this.successMessage = 'Document publié.'; this.loadDocuments(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur publication.'
    });
  }

  archiveDocument(id: string): void {
    if (!confirm('Archiver ce document ?')) return;
    this.governanceService.archiveDocument(id).subscribe({
      next: () => { this.successMessage = 'Document archivé.'; this.loadDocuments(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur archivage.'
    });
  }

  deleteDocument(id: string): void {
    if (!confirm('Supprimer ce document ?')) return;
    this.governanceService.deleteDocument(id).subscribe({
      next: () => { this.successMessage = 'Document supprimé.'; this.loadDocuments(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur suppression.'
    });
  }

  // ── Responsibility actions ──
  openCreateResponsibility(): void {
    this.createResponsibilityForm.reset({ assigneeId: this.currentUserId });
    this.showCreateResponsibilityModal = true;
  }

  openEditResponsibility(resp: GovernanceResponsibility): void {
    this.selectedResponsibility = resp;
    this.editResponsibilityForm.patchValue({
      title:       resp.title,
      description: resp.description,
      scope:       resp.scope,
      startDate:   resp.startDate?.substring(0, 10),
      endDate:     resp.endDate?.substring(0, 10)
    });
    this.showEditResponsibilityModal = true;
  }

  submitCreateResponsibility(): void {
    if (this.createResponsibilityForm.invalid) return;
    this.loading = true;
    this.governanceService.createResponsibility(this.createResponsibilityForm.value).subscribe({
      next: () => {
        this.successMessage = 'Responsabilité créée.';
        this.showCreateResponsibilityModal = false;
        this.loading = false;
        this.loadResponsibilities();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => { this.error = 'Erreur création.'; this.loading = false; }
    });
  }

  submitEditResponsibility(): void {
    if (!this.selectedResponsibility) return;
    this.loading = true;
    this.governanceService.updateResponsibility(this.selectedResponsibility.id, this.editResponsibilityForm.value).subscribe({
      next: () => {
        this.successMessage = 'Responsabilité modifiée.';
        this.showEditResponsibilityModal = false;
        this.loading = false;
        this.loadResponsibilities();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => { this.error = 'Erreur modification.'; this.loading = false; }
    });
  }

  deleteResponsibility(id: string): void {
    if (!confirm('Supprimer cette responsabilité ?')) return;
    this.governanceService.deleteResponsibility(id).subscribe({
      next: () => { this.successMessage = 'Responsabilité supprimée.'; this.loadResponsibilities(); setTimeout(() => this.successMessage = '', 3000); },
      error: () => this.error = 'Erreur suppression.'
    });
  }

  getUserName(user: any): string {
    if (!user) return '—';
    return `${user.firstname} ${user.lastname}`;
  }

  getPolicyStatusClass(status: string): string {
    switch (status) {
      case 'APPROVED':     return 'badge-resolved';
      case 'UNDER_REVIEW': return 'badge-progress';
      case 'DRAFT':        return 'badge-open';
      case 'DEPRECATED':   return 'badge-default';
      default:             return 'badge-default';
    }
  }

  getDocumentStatusClass(status: string): string {
    switch (status) {
      case 'PUBLISHED': return 'badge-resolved';
      case 'DRAFT':     return 'badge-open';
      case 'ARCHIVED':  return 'badge-accepted';
      case 'OBSOLETE':  return 'badge-default';
      default:          return 'badge-default';
    }
  }

  getResponsibilityStatusClass(status: string): string {
    switch (status) {
      case 'ACTIVE':   return 'badge-resolved';
      case 'PENDING':  return 'badge-progress';
      case 'INACTIVE': return 'badge-default';
      default:         return 'badge-default';
    }
  }
}