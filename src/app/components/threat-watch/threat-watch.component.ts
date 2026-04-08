import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ThreatWatchService } from '../../core/services/threat-watch.service';
import { ThreatService } from '../../core/services/threat.service';
import { ThreatWatchSource, ThreatWatchEntry } from '../../core/models/threat-watch.model';
import { Threat } from '../../core/models/threat.model';

@Component({
  selector: 'app-threat-watch',
  templateUrl: './threat-watch.component.html',
  styleUrls: ['./threat-watch.component.scss']
})
export class ThreatWatchComponent implements OnInit {

  sources: ThreatWatchSource[] = [];
  inboxEntries: ThreatWatchEntry[] = [];
  processedEntries: ThreatWatchEntry[] = [];
  threats: Threat[] = [];

  activeTab: 'sources' | 'inbox' | 'processed' = 'sources';

  showCreateModal = false;
  showEditModal = false;
  showLinkModal = false;

  selectedSource: ThreatWatchSource | null = null;
  selectedEntry: ThreatWatchEntry | null = null;
  linkThreatId = '';

  loading = false;
  sourcesLoading = false;
  inboxLoading = false;
  processedLoading = false;
  fetchingIds: Set<string> = new Set();

  error = '';
  successMessage = '';

  // Pagination — inbox
  inboxPage = 0;
  inboxTotal = 0;
  // Pagination — processed
  processedPage = 0;
  processedTotal = 0;
  readonly pageSize = 20;

  createForm!: FormGroup;
  editForm!: FormGroup;

  sourceTypes = ['RSS', 'CERT_FR', 'CERT_ENISA', 'MITRE', 'SECTOR'];

  constructor(
    private watchService: ThreatWatchService,
    private threatService: ThreatService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.initForms();
    this.loadSources();
  }

  initForms(): void {
    this.createForm = this.fb.group({
      name:        ['', Validators.required],
      url:         ['', Validators.required],
      type:        ['RSS', Validators.required],
      description: [''],
      enabled:     [true]
    });

    this.editForm = this.fb.group({
      name:        ['', Validators.required],
      url:         ['', Validators.required],
      type:        ['', Validators.required],
      description: [''],
      enabled:     [true]
    });
  }

  // ── Tab switching ─────────────────────────────────────────────────────────

  switchTab(tab: 'sources' | 'inbox' | 'processed'): void {
    this.activeTab = tab;
    if (tab === 'inbox'     && this.inboxEntries.length === 0)     this.loadInbox();
    if (tab === 'processed' && this.processedEntries.length === 0) this.loadProcessed();
  }

  // ── Sources ───────────────────────────────────────────────────────────────

  loadSources(): void {
    this.sourcesLoading = true;
    this.watchService.getSources(0, 100).subscribe({
      next: (data) => {
        this.sources = data.content;
        this.sourcesLoading = false;
      },
      error: () => {
        this.error = 'Erreur chargement sources.';
        this.sourcesLoading = false;
      }
    });
  }

  openCreate(): void {
    this.createForm.reset({ type: 'RSS', enabled: true });
    this.showCreateModal = true;
  }

  openEdit(source: ThreatWatchSource): void {
    this.selectedSource = source;
    this.editForm.patchValue({
      name: source.name, url: source.url, type: source.type,
      description: source.description ?? '', enabled: source.enabled
    });
    this.showEditModal = true;
  }

  submitCreate(): void {
    if (this.createForm.invalid) return;
    this.loading = true;
    this.watchService.createSource(this.createForm.value).subscribe({
      next: () => {
        this.successMessage = 'Source créée.';
        this.showCreateModal = false;
        this.loading = false;
        this.loadSources();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => { this.error = 'Erreur création.'; this.loading = false; }
    });
  }

  submitEdit(): void {
    if (!this.selectedSource || this.editForm.invalid) return;
    this.loading = true;
    this.watchService.updateSource(this.selectedSource.id, this.editForm.value).subscribe({
      next: () => {
        this.successMessage = 'Source modifiée.';
        this.showEditModal = false;
        this.loading = false;
        this.loadSources();
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => { this.error = 'Erreur modification.'; this.loading = false; }
    });
  }

  toggleEnabled(source: ThreatWatchSource): void {
    this.watchService.updateSource(source.id, { enabled: !source.enabled }).subscribe({
      next: (updated) => {
        source.enabled = updated.enabled;
        this.successMessage = `Source ${updated.enabled ? 'activée' : 'désactivée'}.`;
        setTimeout(() => this.successMessage = '', 2000);
      },
      error: () => this.error = 'Erreur mise à jour.'
    });
  }

  deleteSource(id: string): void {
    if (!confirm('Supprimer cette source ?')) return;
    this.watchService.deleteSource(id).subscribe({
      next: () => {
        this.successMessage = 'Source supprimée.';
        this.sources = this.sources.filter(s => s.id !== id);
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => this.error = 'Erreur suppression.'
    });
  }

  fetchNow(source: ThreatWatchSource): void {
    this.fetchingIds.add(source.id);
    this.watchService.fetchSource(source.id).subscribe({
      next: (updated) => {
        this.fetchingIds.delete(source.id);
        const count = updated.lastFetchCount ?? 0;
        this.successMessage = `Fetch OK — ${count} nouvelle(s) entrée(s) importée(s).`;
        // Refresh the card
        const idx = this.sources.findIndex(s => s.id === source.id);
        if (idx !== -1) this.sources[idx] = updated;
        // Refresh inbox if open
        if (this.activeTab === 'inbox') this.loadInbox(0);
        setTimeout(() => this.successMessage = '', 4000);
      },
      error: () => {
        this.fetchingIds.delete(source.id);
        this.error = 'Erreur lors du fetch.';
      }
    });
  }

  isFetching(id: string): boolean {
    return this.fetchingIds.has(id);
  }

  // ── Inbox ─────────────────────────────────────────────────────────────────

  loadInbox(page = 0): void {
    this.inboxLoading = true;
    this.inboxPage = page;
    this.watchService.getEntries(page, this.pageSize, undefined, false).subscribe({
      next: (data) => {
        this.inboxEntries = data.content;
        this.inboxTotal = data.totalElements;
        this.inboxLoading = false;
      },
      error: () => { this.error = 'Erreur chargement inbox.'; this.inboxLoading = false; }
    });
  }

  // ── Processed ─────────────────────────────────────────────────────────────

  loadProcessed(page = 0): void {
    this.processedLoading = true;
    this.processedPage = page;
    this.watchService.getEntries(page, this.pageSize, undefined, true).subscribe({
      next: (data) => {
        this.processedEntries = data.content;
        this.processedTotal = data.totalElements;
        this.processedLoading = false;
      },
      error: () => { this.error = 'Erreur chargement entrées traitées.'; this.processedLoading = false; }
    });
  }

  // ── Link to threat / Dismiss ──────────────────────────────────────────────

  openLinkModal(entry: ThreatWatchEntry): void {
    this.selectedEntry = entry;
    this.linkThreatId = '';
    if (this.threats.length === 0) this.loadThreats();
    this.showLinkModal = true;
  }

  loadThreats(): void {
    this.threatService.getAll(0, 200).subscribe({
      next: (data) => this.threats = data.content,
      error: () => {}
    });
  }

  submitLink(): void {
    if (!this.selectedEntry || !this.linkThreatId) return;
    this.loading = true;
    this.watchService.processEntry(this.selectedEntry.id, { linkedThreatId: this.linkThreatId }).subscribe({
      next: () => {
        this.successMessage = 'Entrée liée à la menace.';
        this.showLinkModal = false;
        this.loading = false;
        this.inboxEntries = this.inboxEntries.filter(e => e.id !== this.selectedEntry!.id);
        this.inboxTotal--;
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: () => { this.error = 'Erreur lors de la liaison.'; this.loading = false; }
    });
  }

  dismiss(entry: ThreatWatchEntry): void {
    if (!confirm('Ignorer cette entrée ?')) return;
    this.watchService.processEntry(entry.id, {}).subscribe({
      next: () => {
        this.successMessage = 'Entrée ignorée.';
        this.inboxEntries = this.inboxEntries.filter(e => e.id !== entry.id);
        this.inboxTotal--;
        setTimeout(() => this.successMessage = '', 2000);
      },
      error: () => this.error = 'Erreur dismiss.'
    });
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  getTypeClass(type: string): string {
    switch (type) {
      case 'RSS':        return 'type-rss';
      case 'CERT_FR':    return 'type-cert';
      case 'CERT_ENISA': return 'type-cert';
      case 'MITRE':      return 'type-mitre';
      case 'SECTOR':     return 'type-sector';
      default:           return 'type-default';
    }
  }

  get inboxPages(): number { return Math.ceil(this.inboxTotal / this.pageSize); }
  get processedPages(): number { return Math.ceil(this.processedTotal / this.pageSize); }
}
