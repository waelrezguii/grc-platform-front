import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RiskRegisterPage } from '../models/risk-register.model';
import { RiskSummary, Heatmap } from '../models/dashboard.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class RiskRegisterService {

  private readonly API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getAll(page = 0, size = 20): Observable<RiskRegisterPage> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<RiskRegisterPage>(`${this.API_URL}/api/risk-register`, { params });
  }

  getSummary(): Observable<RiskSummary> {
    return this.http.get<RiskSummary>(`${this.API_URL}/api/risk-register/summary`);
  }

  getHeatmap(): Observable<Heatmap> {
    return this.http.get<Heatmap>(`${this.API_URL}/api/risk-register/heatmap`);
  }
}