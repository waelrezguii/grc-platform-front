import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ThreatWatchSource,
  ThreatWatchSourcePage,
  ThreatWatchSourceRequest,
  ThreatWatchEntry,
  ThreatWatchEntryPage,
  ThreatWatchProcessRequest
} from '../models/threat-watch.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ThreatWatchService {

  private readonly base = `${environment.apiUrl}/api/threat-watch`;

  constructor(private http: HttpClient) {}

  // ── Sources ────────────────────────────────────────────────────────────────

  /** GET /api/threat-watch/sources?enabled=&page=&size= */
  getSources(page = 0, size = 20, enabled?: boolean): Observable<ThreatWatchSourcePage> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (enabled !== undefined) params = params.set('enabled', enabled);
    return this.http.get<ThreatWatchSourcePage>(`${this.base}/sources`, { params });
  }

  /** POST /api/threat-watch/sources */
  createSource(dto: ThreatWatchSourceRequest): Observable<ThreatWatchSource> {
    return this.http.post<ThreatWatchSource>(`${this.base}/sources`, dto);
  }

  /** PATCH /api/threat-watch/sources/{id} */
  updateSource(id: string, dto: Partial<ThreatWatchSourceRequest>): Observable<ThreatWatchSource> {
    return this.http.patch<ThreatWatchSource>(`${this.base}/sources/${id}`, dto);
  }

  /** DELETE /api/threat-watch/sources/{id} */
  deleteSource(id: string): Observable<any> {
    return this.http.delete(`${this.base}/sources/${id}`);
  }

  /**
   * POST /api/threat-watch/sources/{id}/fetch
   * Triggers an immediate RSS/feed fetch; returns the updated source
   * (lastFetchAt + lastFetchCount refreshed).
   */
  fetchSource(id: string): Observable<ThreatWatchSource> {
    return this.http.post<ThreatWatchSource>(`${this.base}/sources/${id}/fetch`, {});
  }

  // ── Entries ────────────────────────────────────────────────────────────────

  /**
   * GET /api/threat-watch/entries?sourceId=&processed=&page=&size=
   * Pass processed=false for the inbox, processed=true for the processed tab.
   * Omit processed to get all entries regardless of state.
   */
  getEntries(page = 0, size = 20, sourceId?: string, processed?: boolean): Observable<ThreatWatchEntryPage> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (sourceId  !== undefined) params = params.set('sourceId', sourceId);
    if (processed !== undefined) params = params.set('processed', processed);
    return this.http.get<ThreatWatchEntryPage>(`${this.base}/entries`, { params });
  }

  /**
   * PATCH /api/threat-watch/entries/{id}/process
   * Pass linkedThreatId to link the entry to an existing threat.
   * Omit linkedThreatId (or pass empty object) to dismiss without linking.
   */
  processEntry(id: string, dto: ThreatWatchProcessRequest = {}): Observable<ThreatWatchEntry> {
    return this.http.patch<ThreatWatchEntry>(`${this.base}/entries/${id}/process`, dto);
  }
}
