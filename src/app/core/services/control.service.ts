import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Control, ControlPage } from '../models/control.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ControlService {

  private readonly API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getAll(page = 0, size = 20): Observable<ControlPage> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ControlPage>(`${this.API_URL}/api/controls`, { params });
  }

  create(dto: any): Observable<Control> {
    return this.http.post<Control>(`${this.API_URL}/api/controls`, dto);
  }

  update(id: string, dto: any): Observable<Control> {
    return this.http.patch<Control>(`${this.API_URL}/api/controls/${id}`, dto);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/controls/${id}`);
  }

  implement(id: string): Observable<Control> {
    return this.http.post<Control>(`${this.API_URL}/api/controls/${id}/implement`, {});
  }

  review(id: string, dto: any): Observable<Control> {
    return this.http.post<Control>(`${this.API_URL}/api/controls/${id}/review`, dto);
  }

  retire(id: string): Observable<Control> {
    return this.http.post<Control>(`${this.API_URL}/api/controls/${id}/retire`, {});
  }

  getHistory(id: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/api/controls/${id}/history`);
  }

  validate(id: string): Observable<Control> {
    return this.http.post<Control>(`${this.API_URL}/api/controls/${id}/validate`, {});
  }

  exportCsv(filters?: { categoryId?: string; typeId?: string; status?: string; effectiveness?: string; assetId?: string; scenarioId?: string }): Observable<Blob> {
    let params = new HttpParams();
    if (filters) {
      Object.entries(filters).forEach(([k, v]) => { if (v) params = params.set(k, v); });
    }
    return this.http.get(`${this.API_URL}/api/controls/export`, { params, responseType: 'blob' });
  }

  getCategories(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/api/control-categories`);
  }

  getTypes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/api/control-types`);
  }
}