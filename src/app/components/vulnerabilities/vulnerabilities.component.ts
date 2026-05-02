import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { VulnerabilityService } from '../../core/services/vulnerability.service';
import { AssetService } from '../../core/services/asset.service';
import { ArchiveRulesService } from '../../core/services/archive-rules.service';
import { AuthService } from '../../core/services/auth.service';
import { Vulnerability } from '../../core/models/vulnerability.model';
import { Asset } from '../../core/models/asset.model';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-vulnerabilities',
  templateUrl: './vulnerabilities.component.html',
  styleUrls: ['./vulnerabilities.component.scss']
})
export class VulnerabilitiesComponent implements OnInit {

  vulnerabilities: Vulnerability[] = [];
  assets: Asset[] = [];
  users: any[] = [];

  loading = false;
  error = '';
  successMessage = '';

  showCreateModal = false;
  showEditModal = false;
  selectedVuln: Vulnerability | null = null;

  showArchived = false;
  totalElements = 0;
  currentPage = 0;
  pageSize = 20;

  createForm!: FormGroup;
  editForm!: FormGroup;

  criticalities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
  sources = ['MANUAL', 'CVE', 'SCAN'];
  statuses = ['OPEN', 'IN_TREATMENT', 'RESOLVED', 'ACCEPTED'];

  get isSuperAdmin(): boolean { return this.authService.isSuperAdmin(); }

  constructor(
    private vulnService: VulnerabilityService,
    private assetService: AssetService,
    private archiveRulesService: ArchiveRulesService,
    public authService: AuthService,
    private fb: FormBuilder,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.initForms();
    this.loadVulnerabilities();
    this.loadAssets();
    this.loadUsers();
  }

  initForms(): void {
    this.createForm = this.fb.group({
      title:                ['', Validators.required],
      description:          [''],
      cveId:                [''],
      cvssScore:            [null, [Validators.min(0), Validators.max(10)]],
      criticality:          ['HIGH', Validators.required],
      source:               ['MANUAL', Validators.required],
      assetId:              ['', Validators.required],
      ownerId:              [''],
      exploitationScenario: [''],
      remediationPlan:      ['']
    });

    this.editForm = this.fb.group({
      title:                [''],
      description:          [''],
      cveId:                [''],
      cvssScore:            [null, [Validators.min(0), Validators.max(10)]],
      criticality:          [''],
      status:               [''],
      ownerId:              [''],
      exploitationScenario: [''],
      remediationPlan:      ['']
    });
  }

  loadVulnerabilities(): void {
    this.loading = true;
    this.vulnService.getAll(this.currentPage, this.pageSize, this.showArchived).subscribe({
      next: (data) => {
        this.vulnerabilities = data.content;
        this.totalElements = data.totalElements;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur lors du chargement des vulnérabilités.';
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

  loadUsers(): void {
    this.http.get<any>(`${environment.apiUrl}/api/users?size=200`).subscribe({
      next: (data) => this.users = Array.isArray(data) ? data : (data.content ?? []),
      error: () => {}
    });
  }

  toggleArchived(): void {
    this.showArchived = !this.showArchived;
    this.currentPage = 0;
    this.loadVulnerabilities();
  }

  openCreate(): void {
    this.createForm.reset({ criticality: 'HIGH', source: 'MANUAL', assetId: '' });
    this.showCreateModal = true;
  }

  openEdit(vuln: Vulnerability): void {
    this.selectedVuln = vuln;
    this.editForm.enable();
    this.editForm.patchValue({
      title:                vuln.title,
      description:          vuln.description,
      cveId:                vuln.cveId,
      cvssScore:            vuln.cvssScore,
      criticality:          vuln.criticality,
      status:               vuln.status,
      ownerId:              vuln.owner?.id ?? '',
      exploitationScenario: vuln.exploitationScenario ?? '',
      remediationPlan:      vuln.remediationPlan ?? ''
    });
    if (vuln.source === 'SCAN') {
      this.editForm.get('title')?.disable();
      this.editForm.get('description')?.disable();
      this.editForm.get('cveId')?.disable();
      this.editForm.get('cvssScore')?.disable();
      this.editForm.get('criticality')?.disable();
      this.editForm.get('status')?.disable();
    }
    this.showEditModal = true;
  }

  submitCreate(): void {
    if (this.createForm.invalid) return;
    this.loading = true;
    this.vulnService.create(this.createForm.value).subscribe({
      next: () => {
        this.successMessage = 'Vulnérabilité créée avec succès.';
        this.showCreateModal = false;
        this.loading = false;
        this.loadVulnerabilities();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur lors de la création.';
        this.loading = false;
      }
    });
  }

  submitEdit(): void {
    if (!this.selectedVuln) return;
    this.loading = true;
    this.vulnService.update(this.selectedVuln.id, this.editForm.getRawValue()).subscribe({
      next: () => {
        this.successMessage = 'Vulnérabilité modifiée.';
        this.showEditModal = false;
        this.loading = false;
        this.loadVulnerabilities();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur modification.';
        this.loading = false;
      }
    });
  }

  validate(id: string): void {
    if (!confirm('Valider cette vulnérabilité ?')) return;
    this.vulnService.validate(id).subscribe({
      next: () => {
        this.successMessage = 'Vulnérabilité validée.';
        this.loadVulnerabilities();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur validation.'
    });
  }

  deleteVuln(id: string): void {
    if (!confirm('Supprimer cette vulnérabilité ?')) return;
    this.vulnService.delete(id).subscribe({
      next: () => {
        this.successMessage = 'Vulnérabilité supprimée.';
        this.loadVulnerabilities();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur suppression.'
    });
  }

  unarchiveVuln(id: string): void {
    if (!confirm('Restaurer cette vulnérabilité depuis les archives ?')) return;
    this.archiveRulesService.unarchive({ entityType: 'VULNERABILITY', entityId: id }).subscribe({
      next: () => {
        this.successMessage = 'Vulnérabilité désarchivée.';
        this.loadVulnerabilities();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (err) => {
        if (err.status === 400) this.error = 'Enregistrement non archivé.';
        else if (err.status === 404) this.error = 'Enregistrement introuvable.';
        else this.error = 'Erreur lors du désarchivage.';
      }
    });
  }

  getAssetName(assetId: string): string {
    const asset = this.assets.find(a => a.id === assetId);
    return asset ? asset.name : assetId;
  }

  getCriticalityClass(criticality: string): string {
    switch (criticality) {
      case 'CRITICAL': return 'badge-critical';
      case 'HIGH':     return 'badge-high';
      case 'MEDIUM':   return 'badge-medium';
      case 'LOW':      return 'badge-low';
      default:         return 'badge-default';
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'OPEN':         return 'badge-open';
      case 'IN_TREATMENT': return 'badge-progress';
      case 'RESOLVED':     return 'badge-resolved';
      case 'ACCEPTED':     return 'badge-accepted';
      default:             return 'badge-default';
    }
  }

  getSourceClass(source: string): string {
    switch (source) {
      case 'SCAN':   return 'badge-progress';
      case 'CVE':    return 'badge-high';
      case 'MANUAL': return 'badge-default';
      default:       return 'badge-default';
    }
  }

  getCvssClass(score: number): string {
    if (score >= 9) return 'text-danger fw-bold';
    if (score >= 7) return 'text-warning fw-bold';
    if (score >= 4) return 'text-info';
    return 'text-success';
  }
}
