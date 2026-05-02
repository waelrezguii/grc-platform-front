import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Threat, ThreatPage } from '../models/threat.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ThreatService {

  private readonly API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getAll(page = 0, size = 20): Observable<ThreatPage> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ThreatPage>(`${this.API_URL}/api/threats`, { params });
  }

  create(dto: any): Observable<Threat> {
    return this.http.post<Threat>(`${this.API_URL}/api/threats`, dto);
  }

  update(id: string, dto: any): Observable<Threat> {
    return this.http.patch<Threat>(`${this.API_URL}/api/threats/${id}`, dto);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/threats/${id}`);
  }

  validate(id: string): Observable<any> {
    return this.http.post(`${this.API_URL}/api/threats/${id}/validate`, {});
  }

  review(id: string, dto: { notes: string; nextReviewDue?: string }): Observable<any> {
    return this.http.post(`${this.API_URL}/api/threats/${id}/review`, dto);
  }
}