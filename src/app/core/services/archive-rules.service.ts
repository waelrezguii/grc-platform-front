import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ArchiveRule, ArchiveRuleRequest, UnarchiveRequest } from '../models/archive-rule.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ArchiveRulesService {

  private readonly base = `${environment.apiUrl}/api/archive-rules`;

  constructor(private http: HttpClient) {}

  /** GET /api/archive-rules — plain list, no pagination */
  getAll(): Observable<ArchiveRule[]> {
    return this.http.get<ArchiveRule[]>(this.base);
  }

  /** GET /api/archive-rules/{id} */
  getById(id: string): Observable<ArchiveRule> {
    return this.http.get<ArchiveRule>(`${this.base}/${id}`);
  }

  /** POST /api/archive-rules */
  create(dto: ArchiveRuleRequest): Observable<ArchiveRule> {
    return this.http.post<ArchiveRule>(this.base, dto);
  }

  /** PATCH /api/archive-rules/{id} */
  update(id: string, dto: Partial<ArchiveRuleRequest>): Observable<ArchiveRule> {
    return this.http.patch<ArchiveRule>(`${this.base}/${id}`, dto);
  }

  /** DELETE /api/archive-rules/{id} — returns 204 No Content */
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  /**
   * POST /api/archive-rules/{id}/run
   * Executes the rule immediately; returns the updated rule
   * with lastRunAt and lastRunArchived refreshed.
   */
  run(id: string): Observable<ArchiveRule> {
    return this.http.post<ArchiveRule>(`${this.base}/${id}/run`, {});
  }

  /**
   * POST /api/archive-rules/unarchive
   * Restores an archived record back to its pre-archive state.
   * Returns 204 No Content on success.
   */
  unarchive(req: UnarchiveRequest): Observable<void> {
    return this.http.post<void>(`${this.base}/unarchive`, req);
  }
}
