import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RiskSummary, Heatmap } from '../models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {

  private readonly API_URL = 'http://localhost:8080';

  constructor(private http: HttpClient) {}

  getSummary(): Observable<RiskSummary> {
    return this.http.get<RiskSummary>(`${this.API_URL}/api/risk-register/summary`);
  }

  getHeatmap(): Observable<Heatmap> {
    return this.http.get<Heatmap>(`${this.API_URL}/api/risk-register/heatmap`);
  }
}