import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RiskScenario, RiskScenarioPage, ScenarioIncident } from '../models/risk-scenario.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class RiskScenarioService {

  private readonly API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getAll(page = 0, size = 20, archived = false): Observable<RiskScenarioPage> {
    const params = new HttpParams().set('page', page).set('size', size).set('archived', archived);
    return this.http.get<RiskScenarioPage>(`${this.API_URL}/api/scenarios`, { params });
  }

  create(dto: any): Observable<RiskScenario> {
    return this.http.post<RiskScenario>(`${this.API_URL}/api/scenarios`, dto);
  }

  update(id: string, dto: any): Observable<RiskScenario> {
    return this.http.patch<RiskScenario>(`${this.API_URL}/api/scenarios/${id}`, dto);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/scenarios/${id}`);
  }

  submit(id: string): Observable<any> {
    return this.http.post(`${this.API_URL}/api/scenarios/${id}/submit`, {});
  }

  validate(id: string): Observable<any> {
    return this.http.post(`${this.API_URL}/api/scenarios/${id}/validate`, {});
  }

  review(id: string, dto: { notes: string; nextReviewDue?: string }): Observable<any> {
    return this.http.post(`${this.API_URL}/api/scenarios/${id}/review`, dto);
  }

  getIncidents(scenarioId: string): Observable<ScenarioIncident[]> {
    return this.http.get<ScenarioIncident[]>(`${this.API_URL}/api/scenarios/${scenarioId}/incidents`);
  }

  createIncident(scenarioId: string, dto: any): Observable<ScenarioIncident> {
    return this.http.post<ScenarioIncident>(`${this.API_URL}/api/scenarios/${scenarioId}/incidents`, dto);
  }

  updateIncident(scenarioId: string, incidentId: string, dto: any): Observable<ScenarioIncident> {
    return this.http.patch<ScenarioIncident>(`${this.API_URL}/api/scenarios/${scenarioId}/incidents/${incidentId}`, dto);
  }

  deleteIncident(scenarioId: string, incidentId: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/scenarios/${scenarioId}/incidents/${incidentId}`);
  }

  getHistory(scenarioId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/api/scenarios/${scenarioId}/history`);
  }

  getHistoryVersion(scenarioId: string, historyId: string): Observable<any> {
    return this.http.get(`${this.API_URL}/api/scenarios/${scenarioId}/history/${historyId}`);
  }
}