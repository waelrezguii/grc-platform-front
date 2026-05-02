import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ScenarioPriorityConfig,
  ScenarioPriorityConfigPage,
  ScenarioPriorityConfigRequest,
  PriorityConfigHistory
} from '../models/priority-config.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PriorityConfigService {

  private readonly base = `${environment.apiUrl}/api/priority-config`;

  constructor(private http: HttpClient) {}

  /** GET /api/priority-config?name=&page=&size= */
  getAll(page = 0, size = 20, name?: string): Observable<ScenarioPriorityConfigPage> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (name) params = params.set('name', name);
    return this.http.get<ScenarioPriorityConfigPage>(this.base, { params });
  }

  /** GET /api/priority-config/{id} */
  getById(id: string): Observable<ScenarioPriorityConfig> {
    return this.http.get<ScenarioPriorityConfig>(`${this.base}/${id}`);
  }

  /** POST /api/priority-config */
  create(dto: ScenarioPriorityConfigRequest): Observable<ScenarioPriorityConfig> {
    return this.http.post<ScenarioPriorityConfig>(this.base, dto);
  }

  /** PATCH /api/priority-config/{id} */
  update(id: string, dto: Partial<ScenarioPriorityConfigRequest>): Observable<ScenarioPriorityConfig> {
    return this.http.patch<ScenarioPriorityConfig>(`${this.base}/${id}`, dto);
  }

  /** DELETE /api/priority-config/{id} */
  delete(id: string): Observable<any> {
    return this.http.delete(`${this.base}/${id}`);
  }

  /**
   * POST /api/priority-config/{id}/activate
   * Deactivates all other configs then activates this one,
   * triggering a batch recalculation of all scenario priority scores.
   */
  activate(id: string): Observable<ScenarioPriorityConfig> {
    return this.http.post<ScenarioPriorityConfig>(`${this.base}/${id}/activate`, {});
  }

  /**
   * GET /api/priority-config/{id}/history
   * Returns the raw entity list — backend serialises changedAt, changedBy,
   * changeSummary and snapshot directly from ScenarioPriorityConfigHistory.
   */
  getHistory(id: string): Observable<PriorityConfigHistory[]> {
    return this.http.get<PriorityConfigHistory[]>(`${this.base}/${id}/history`);
  }
}
