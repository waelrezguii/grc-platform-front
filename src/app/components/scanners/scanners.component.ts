import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ScannerService } from '../../core/services/scanner.service';
import { VulnerabilityScanner, ScannerSyncLog } from '../../core/models/scanner.model';

@Component({
  selector: 'app-scanners',
  templateUrl: './scanners.component.html',
  styleUrls: ['./scanners.component.scss']
})
export class ScannersComponent implements OnInit {

  scanners: VulnerabilityScanner[] = [];
  allLogs: ScannerSyncLog[] = [];
  scannerLogs: ScannerSyncLog[] = [];
  selectedScanner: VulnerabilityScanner | null = null;

  activeTab: 'scanners' | 'logs' = 'scanners';
  showLogsPanel = false;
  showCreateModal = false;
  showEditModal = false;

  loading = false;
  logsLoading = false;
  allLogsLoading = false;
  syncingIds: Set<string> = new Set();

  error = '';
  successMessage = '';

  createForm!: FormGroup;
  editForm!: FormGroup;

  scannerTypes = ['NESSUS', 'QUALYS', 'OPENVAS'];

  constructor(
    private scannerService: ScannerService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initForms();
    this.loadScanners();
  }

  initForms(): void {
    this.createForm = this.fb.group({
      name:     ['', Validators.required],
      type:     ['NESSUS', Validators.required],
      baseUrl:  ['', Validators.required],
      apiKey:   [''],
      username: [''],
      password: [''],
      enabled:  [true]
    });

    this.editForm = this.fb.group({
      name:     ['', Validators.required],
      type:     ['', Validators.required],
      baseUrl:  ['', Validators.required],
      apiKey:   [''],
      username: [''],
      password: [''],
      enabled:  [true]
    });
  }

  loadScanners(): void {
    this.loading = true;
    this.scannerService.getAll().subscribe({
      next: (data) => {
        this.scanners = data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur chargement scanners.';
        this.loading = false;
      }
    });
  }

  loadAllLogs(): void {
    this.allLogsLoading = true;
    this.scannerService.getAllLogs().subscribe({
      next: (data) => {
        this.allLogs = data;
        this.allLogsLoading = false;
      },
      error: () => {
        this.error = 'Erreur chargement logs.';
        this.allLogsLoading = false;
      }
    });
  }

  openLogs(scanner: VulnerabilityScanner): void {
    this.selectedScanner = scanner;
    this.logsLoading = true;
    this.showLogsPanel = true;
    this.scannerService.getLogs(scanner.id).subscribe({
      next: (data) => {
        this.scannerLogs = data;
        this.logsLoading = false;
      },
      error: () => {
        this.error = 'Erreur chargement logs du scanner.';
        this.logsLoading = false;
      }
    });
  }

  closeLogs(): void {
    this.showLogsPanel = false;
    this.selectedScanner = null;
    this.scannerLogs = [];
  }

  switchTab(tab: 'scanners' | 'logs'): void {
    this.activeTab = tab;
    if (tab === 'logs' && this.allLogs.length === 0) {
      this.loadAllLogs();
    }
  }

  openCreate(): void {
    this.createForm.reset({ type: 'NESSUS', enabled: true });
    this.showCreateModal = true;
  }

  openEdit(scanner: VulnerabilityScanner): void {
    this.selectedScanner = scanner;
    this.editForm.patchValue({
      name:     scanner.name,
      type:     scanner.type,
      baseUrl:  scanner.baseUrl,
      apiKey:   '',
      username: '',
      password: '',
      enabled:  scanner.enabled
    });
    this.showEditModal = true;
  }

  submitCreate(): void {
    if (this.createForm.invalid) return;
    this.loading = true;
    this.scannerService.create(this.createForm.value).subscribe({
      next: () => {
        this.successMessage = 'Scanner créé.';
        this.showCreateModal = false;
        this.loading = false;
        this.loadScanners();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur création scanner.';
        this.loading = false;
      }
    });
  }

  submitEdit(): void {
    if (!this.selectedScanner || this.editForm.invalid) return;
    this.loading = true;
    // Only send password/apiKey if non-empty (avoid overwriting with blank)
    const raw = this.editForm.value;
    const dto: any = {
      name: raw.name, type: raw.type, baseUrl: raw.baseUrl, enabled: raw.enabled
    };
    if (raw.apiKey)    dto['apiKey']    = raw.apiKey;
    if (raw.username)  dto['username']  = raw.username;
    if (raw.password)  dto['password']  = raw.password;

    this.scannerService.update(this.selectedScanner.id, dto).subscribe({
      next: () => {
        this.successMessage = 'Scanner modifié.';
        this.showEditModal = false;
        this.loading = false;
        this.loadScanners();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => {
        this.error = 'Erreur modification.';
        this.loading = false;
      }
    });
  }

  toggleEnabled(scanner: VulnerabilityScanner): void {
    this.scannerService.update(scanner.id, { enabled: !scanner.enabled }).subscribe({
      next: (updated) => {
        scanner.enabled = updated.enabled;
        this.successMessage = `Scanner ${updated.enabled ? 'activé' : 'désactivé'}.`;
        setTimeout(() => this.successMessage = '', 2000);
      },
      error: () => this.error = 'Erreur mise à jour.'
    });
  }

  syncNow(scanner: VulnerabilityScanner): void {
    this.syncingIds.add(scanner.id);
    this.scannerService.sync(scanner.id).subscribe({
      next: (log) => {
        this.syncingIds.delete(scanner.id);
        const statusMsg = log.status === 'SUCCESS'
          ? `Sync OK — ${log.imported ?? 0} imported, ${log.updated ?? 0} updated`
          : `Sync ${log.status}${log.errorMessage ? ': ' + log.errorMessage : ''}`;
        this.successMessage = statusMsg;
        // Refresh lastSyncAt on the card
        scanner.lastSyncAt = log.completedAt ?? new Date().toISOString();
        // Refresh logs panel if open for this scanner
        if (this.selectedScanner?.id === scanner.id) {
          this.openLogs(scanner);
        }
        setTimeout(() => this.successMessage = '', 5000);
      },
      error: () => {
        this.syncingIds.delete(scanner.id);
        this.error = 'Erreur déclenchement sync.';
      }
    });
  }

  deleteScanner(id: string): void {
    if (!confirm('Supprimer ce scanner ?')) return;
    this.scannerService.delete(id).subscribe({
      next: () => {
        this.successMessage = 'Scanner supprimé.';
        this.scanners = this.scanners.filter(s => s.id !== id);
        if (this.selectedScanner?.id === id) this.closeLogs();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur suppression.'
    });
  }

  isSyncing(id: string): boolean {
    return this.syncingIds.has(id);
  }

  getTypeClass(type: string): string {
    switch (type) {
      case 'NESSUS':  return 'badge-nessus';
      case 'QUALYS':  return 'badge-qualys';
      case 'OPENVAS': return 'badge-openvas';
      default:        return 'badge-default';
    }
  }

  getSyncStatusClass(status: string): string {
    switch (status) {
      case 'SUCCESS': return 'badge-resolved';
      case 'RUNNING': return 'badge-progress';
      case 'PARTIAL': return 'badge-medium';
      case 'FAILED':  return 'badge-critical';
      default:        return 'badge-default';
    }
  }
}
