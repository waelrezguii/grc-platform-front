import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RiskScenario, RiskScenarioPage } from '../models/risk-scenario.model';

@Injectable({ providedIn: 'root' })
export class RiskScenarioService {

  private readonly API_URL = 'http://localhost:8080';

  constructor(private http: HttpClient) {}

  getAll(page = 0, size = 20): Observable<RiskScenarioPage> {
    const params = new HttpParams().set('page', page).set('size', size);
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
}