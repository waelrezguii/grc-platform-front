import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Kri, KriPage, KriCategory, KriSummary } from '../models/kri.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class KriService {

  private readonly API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getAll(page = 0, size = 20): Observable<KriPage> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<KriPage>(`${this.API_URL}/api/kris`, { params });
  }

  getBreached(): Observable<Kri[]> {
    return this.http.get<Kri[]>(`${this.API_URL}/api/kris/breached`);
  }

  getSummary(): Observable<KriSummary> {
    return this.http.get<KriSummary>(`${this.API_URL}/api/kris/summary`);
  }

  create(dto: any): Observable<Kri> {
    return this.http.post<Kri>(`${this.API_URL}/api/kris`, dto);
  }

  update(id: string, dto: any): Observable<Kri> {
    return this.http.patch<Kri>(`${this.API_URL}/api/kris/${id}`, dto);
  }

  updateValue(id: string, value: number): Observable<Kri> {
    const params = new HttpParams().set('value', value);
    return this.http.patch<Kri>(`${this.API_URL}/api/kris/${id}/value`, null, { params });
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/kris/${id}`);
  }

  getHistory(id: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/api/kris/${id}/history`);
  }

  getCategories(): Observable<KriCategory[]> {
    return this.http.get<KriCategory[]>(`${this.API_URL}/api/kri-categories`);
  }
}