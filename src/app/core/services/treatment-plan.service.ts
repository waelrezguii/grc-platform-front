import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TreatmentPlan, TreatmentPlanPage, TreatmentAction } from '../models/treatment-plan.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class TreatmentPlanService {

  private readonly API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getAll(page = 0, size = 20): Observable<TreatmentPlanPage> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<TreatmentPlanPage>(`${this.API_URL}/api/treatment-plans`, { params });
  }

  create(dto: any): Observable<TreatmentPlan> {
    return this.http.post<TreatmentPlan>(`${this.API_URL}/api/treatment-plans`, dto);
  }

  update(id: string, dto: any): Observable<TreatmentPlan> {
    return this.http.patch<TreatmentPlan>(`${this.API_URL}/api/treatment-plans/${id}`, dto);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/treatment-plans/${id}`);
  }

  getActions(planId: string): Observable<TreatmentAction[]> {
    return this.http.get<TreatmentAction[]>(`${this.API_URL}/api/treatment-plans/${planId}/actions`);
  }

  addAction(planId: string, dto: any): Observable<TreatmentAction> {
    return this.http.post<TreatmentAction>(`${this.API_URL}/api/treatment-plans/${planId}/actions`, dto);
  }

  deleteAction(planId: string, actionId: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/treatment-plans/${planId}/actions/${actionId}`);
  }
  approve(id: string): Observable<TreatmentPlan> {
  return this.http.post<TreatmentPlan>(`${this.API_URL}/api/treatment-plans/${id}/approve`, {});
}

start(id: string): Observable<TreatmentPlan> {
  return this.http.post<TreatmentPlan>(`${this.API_URL}/api/treatment-plans/${id}/start`, {});
}

complete(id: string): Observable<TreatmentPlan> {
  return this.http.post<TreatmentPlan>(`${this.API_URL}/api/treatment-plans/${id}/complete`, {});
}

cancel(id: string): Observable<TreatmentPlan> {
  return this.http.post<TreatmentPlan>(`${this.API_URL}/api/treatment-plans/${id}/cancel`, {});
}

getHistory(id: string): Observable<any[]> {
  return this.http.get<any[]>(`${this.API_URL}/api/treatment-plans/${id}/history`);
}
completeAction(planId: string, actionId: string): Observable<TreatmentAction> {
  return this.http.post<TreatmentAction>(
    `${this.API_URL}/api/treatment-plans/${planId}/actions/${actionId}/complete`, {}
  );
}

cancelAction(planId: string, actionId: string): Observable<TreatmentAction> {
  return this.http.post<TreatmentAction>(
    `${this.API_URL}/api/treatment-plans/${planId}/actions/${actionId}/cancel`, {}
  );
}
}