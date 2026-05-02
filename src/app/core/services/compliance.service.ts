import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ComplianceFramework, ComplianceFrameworkPage,
  ComplianceRequirement, ComplianceEvaluation,
  ComplianceEvaluationPage, ComplianceEvaluationItem,
  ComplianceActionPlan, ComplianceActionPlanPage
} from '../models/compliance.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ComplianceService {

  private readonly API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // ── Frameworks ──
  getFrameworks(page = 0, size = 20): Observable<ComplianceFrameworkPage> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ComplianceFrameworkPage>(`${this.API_URL}/api/compliance/frameworks`, { params });
  }

  createFramework(dto: any): Observable<ComplianceFramework> {
    return this.http.post<ComplianceFramework>(`${this.API_URL}/api/compliance/frameworks`, dto);
  }

  updateFramework(id: string, dto: any): Observable<ComplianceFramework> {
    return this.http.patch<ComplianceFramework>(`${this.API_URL}/api/compliance/frameworks/${id}`, dto);
  }

  deprecateFramework(id: string): Observable<ComplianceFramework> {
    return this.http.post<ComplianceFramework>(`${this.API_URL}/api/compliance/frameworks/${id}/deprecate`, {});
  }

  deleteFramework(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/compliance/frameworks/${id}`);
  }

  getRequirements(frameworkId: string): Observable<ComplianceRequirement[]> {
    return this.http.get<ComplianceRequirement[]>(`${this.API_URL}/api/compliance/frameworks/${frameworkId}/requirements`);
  }

  createRequirement(dto: any): Observable<ComplianceRequirement> {
    return this.http.post<ComplianceRequirement>(`${this.API_URL}/api/compliance/frameworks/requirements`, dto);
  }

  updateRequirement(id: string, dto: any): Observable<ComplianceRequirement> {
    return this.http.patch<ComplianceRequirement>(`${this.API_URL}/api/compliance/frameworks/requirements/${id}`, dto);
  }

  deleteRequirement(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/compliance/frameworks/requirements/${id}`);
  }

  // ── Evaluations ──
  getEvaluations(page = 0, size = 20): Observable<ComplianceEvaluationPage> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ComplianceEvaluationPage>(`${this.API_URL}/api/compliance/evaluations`, { params });
  }

  createEvaluation(dto: any): Observable<ComplianceEvaluation> {
    return this.http.post<ComplianceEvaluation>(`${this.API_URL}/api/compliance/evaluations`, dto);
  }

  updateEvaluation(id: string, dto: any): Observable<ComplianceEvaluation> {
    return this.http.patch<ComplianceEvaluation>(`${this.API_URL}/api/compliance/evaluations/${id}`, dto);
  }

  startEvaluation(id: string): Observable<ComplianceEvaluation> {
    return this.http.post<ComplianceEvaluation>(`${this.API_URL}/api/compliance/evaluations/${id}/start`, {});
  }

  completeEvaluation(id: string): Observable<ComplianceEvaluation> {
    return this.http.post<ComplianceEvaluation>(`${this.API_URL}/api/compliance/evaluations/${id}/complete`, {});
  }

  cancelEvaluation(id: string): Observable<ComplianceEvaluation> {
    return this.http.post<ComplianceEvaluation>(`${this.API_URL}/api/compliance/evaluations/${id}/cancel`, {});
  }

  deleteEvaluation(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/compliance/evaluations/${id}`);
  }

  getEvaluationItems(evalId: string): Observable<ComplianceEvaluationItem[]> {
    return this.http.get<ComplianceEvaluationItem[]>(`${this.API_URL}/api/compliance/evaluations/${evalId}/items`);
  }

  addEvaluationItem(evalId: string, dto: any): Observable<ComplianceEvaluationItem> {
    return this.http.post<ComplianceEvaluationItem>(`${this.API_URL}/api/compliance/evaluations/${evalId}/items`, dto);
  }

  updateEvaluationItem(evalId: string, itemId: string, dto: any): Observable<ComplianceEvaluationItem> {
    return this.http.patch<ComplianceEvaluationItem>(`${this.API_URL}/api/compliance/evaluations/${evalId}/items/${itemId}`, dto);
  }

  deleteEvaluationItem(evalId: string, itemId: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/compliance/evaluations/${evalId}/items/${itemId}`);
  }

  // ── Action Plans ──
  getActionPlans(page = 0, size = 20): Observable<ComplianceActionPlanPage> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ComplianceActionPlanPage>(`${this.API_URL}/api/compliance/action-plans`, { params });
  }

  createActionPlan(dto: any): Observable<ComplianceActionPlan> {
    return this.http.post<ComplianceActionPlan>(`${this.API_URL}/api/compliance/action-plans`, dto);
  }

  updateActionPlan(id: string, dto: any): Observable<ComplianceActionPlan> {
    return this.http.patch<ComplianceActionPlan>(`${this.API_URL}/api/compliance/action-plans/${id}`, dto);
  }

  updateActionPlanStatus(id: string, status: string): Observable<ComplianceActionPlan> {
    const params = new HttpParams().set('status', status);
    return this.http.patch<ComplianceActionPlan>(`${this.API_URL}/api/compliance/action-plans/${id}/status`, null, { params });
  }

  deleteActionPlan(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/compliance/action-plans/${id}`);
  }

  getUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/api/users`);
  }
}