import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ImpactEvaluation,
  ImpactEvaluationPage,
  ImpactEvaluationRequest,
  ImpactEvaluationUpdateRequest,
  ImpactEvaluationHistory
} from '../models/impact-evaluation.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ImpactEvaluationService {

  private readonly base = `${environment.apiUrl}/api/impact-evaluations`;

  constructor(private http: HttpClient) {}

  /**
   * GET /api/impact-evaluations?vulnerabilityId=&scenarioId=&page=&size=
   * Both filter params are optional — omit to retrieve all evaluations.
   */
  getAll(page = 0, size = 20, vulnerabilityId?: string, scenarioId?: string): Observable<ImpactEvaluationPage> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (vulnerabilityId) params = params.set('vulnerabilityId', vulnerabilityId);
    if (scenarioId)      params = params.set('scenarioId', scenarioId);
    return this.http.get<ImpactEvaluationPage>(this.base, { params });
  }

  /** GET /api/impact-evaluations/{id} */
  getById(id: string): Observable<ImpactEvaluation> {
    return this.http.get<ImpactEvaluation>(`${this.base}/${id}`);
  }

  /**
   * POST /api/impact-evaluations
   * Backend computes the score from cvss + assetCriticality + exploitationContext.
   * Providing overrideScore requires a non-empty overrideJustification.
   */
  create(dto: ImpactEvaluationRequest): Observable<ImpactEvaluation> {
    return this.http.post<ImpactEvaluation>(this.base, dto);
  }

  /**
   * PATCH /api/impact-evaluations/{id}
   * - Update exploitationContext alone → backend recomputes computedScore.
   * - Provide overrideScore + overrideJustification → applies override.
   * - Provide overrideJustification: "" (empty string) → clears the override.
   */
  update(id: string, dto: ImpactEvaluationUpdateRequest): Observable<ImpactEvaluation> {
    return this.http.patch<ImpactEvaluation>(`${this.base}/${id}`, dto);
  }

  /**
   * DELETE /api/impact-evaluations/{id}
   * Soft-delete; returns { code, message } envelope.
   */
  delete(id: string): Observable<any> {
    return this.http.delete(`${this.base}/${id}`);
  }

  /**
   * GET /api/impact-evaluations/{id}/history
   * Backend returns the raw ImpactEvaluationHistory entity list —
   * each entry has changedBy, changedAt, changeSummary and a jsonb snapshot.
   */
  getHistory(id: string): Observable<ImpactEvaluationHistory[]> {
    return this.http.get<ImpactEvaluationHistory[]>(`${this.base}/${id}/history`);
  }
}
