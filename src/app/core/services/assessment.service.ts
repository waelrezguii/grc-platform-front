import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Assessment, AssessmentPage, Organisation, AppUser } from '../models/assessment.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AssessmentService {

  private readonly API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getAll(page = 0, size = 20): Observable<AssessmentPage> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<AssessmentPage>(`${this.API_URL}/api/assessments`, { params });
  }

  create(dto: any): Observable<Assessment> {
    return this.http.post<Assessment>(`${this.API_URL}/api/assessments`, dto);
  }

  update(id: string, dto: any): Observable<Assessment> {
    return this.http.patch<Assessment>(`${this.API_URL}/api/assessments/${id}`, dto);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/assessments/${id}`);
  }

  submit(id: string): Observable<any> {
    return this.http.post(`${this.API_URL}/api/assessments/${id}/submit`, {});
  }

  approve(id: string): Observable<any> {
    return this.http.post(`${this.API_URL}/api/assessments/${id}/approve`, {});
  }

  getOrganisations(): Observable<Organisation[]> {
    return this.http.get<Organisation[]>(`${this.API_URL}/api/organisations`);
  }

  getUsers(): Observable<AppUser[]> {
    return this.http.get<AppUser[]>(`${this.API_URL}/api/users`);
  }
}