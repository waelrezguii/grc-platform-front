import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  GovernancePolicy, GovernancePolicyPage,
  GovernanceDocument, GovernanceDocumentPage,
  GovernanceResponsibility, GovernanceResponsibilityPage
} from '../models/governance.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class GovernanceService {

  private readonly API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // ── Policies ──
  getPolicies(page = 0, size = 20): Observable<GovernancePolicyPage> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<GovernancePolicyPage>(`${this.API_URL}/api/governance/policies`, { params });
  }

  createPolicy(dto: any): Observable<GovernancePolicy> {
    return this.http.post<GovernancePolicy>(`${this.API_URL}/api/governance/policies`, dto);
  }

  updatePolicy(id: string, dto: any): Observable<GovernancePolicy> {
    return this.http.patch<GovernancePolicy>(`${this.API_URL}/api/governance/policies/${id}`, dto);
  }

  submitPolicy(id: string): Observable<GovernancePolicy> {
    return this.http.post<GovernancePolicy>(`${this.API_URL}/api/governance/policies/${id}/submit`, {});
  }

  approvePolicy(id: string): Observable<GovernancePolicy> {
    return this.http.post<GovernancePolicy>(`${this.API_URL}/api/governance/policies/${id}/approve`, {});
  }

  deprecatePolicy(id: string): Observable<GovernancePolicy> {
    return this.http.post<GovernancePolicy>(`${this.API_URL}/api/governance/policies/${id}/deprecate`, {});
  }

  deletePolicy(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/governance/policies/${id}`);
  }

  getPolicyHistory(id: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/api/governance/policies/${id}/history`);
  }

  getPolicyTypes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/api/policy-types`);
  }

  // ── Documents ──
  getDocuments(page = 0, size = 20): Observable<GovernanceDocumentPage> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<GovernanceDocumentPage>(`${this.API_URL}/api/governance/documents`, { params });
  }

  createDocument(dto: any): Observable<GovernanceDocument> {
    return this.http.post<GovernanceDocument>(`${this.API_URL}/api/governance/documents`, dto);
  }

  updateDocument(id: string, dto: any): Observable<GovernanceDocument> {
    return this.http.patch<GovernanceDocument>(`${this.API_URL}/api/governance/documents/${id}`, dto);
  }

  publishDocument(id: string): Observable<GovernanceDocument> {
    return this.http.post<GovernanceDocument>(`${this.API_URL}/api/governance/documents/${id}/publish`, {});
  }

  archiveDocument(id: string): Observable<GovernanceDocument> {
    return this.http.post<GovernanceDocument>(`${this.API_URL}/api/governance/documents/${id}/archive`, {});
  }

  obsoleteDocument(id: string): Observable<GovernanceDocument> {
    return this.http.post<GovernanceDocument>(`${this.API_URL}/api/governance/documents/${id}/obsolete`, {});
  }

  deleteDocument(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/governance/documents/${id}`);
  }

  getDocumentTypes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/api/document-types`);
  }

  // ── Responsibilities ──
  getResponsibilities(page = 0, size = 20): Observable<GovernanceResponsibilityPage> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<GovernanceResponsibilityPage>(`${this.API_URL}/api/governance/responsibilities`, { params });
  }

  createResponsibility(dto: any): Observable<GovernanceResponsibility> {
    return this.http.post<GovernanceResponsibility>(`${this.API_URL}/api/governance/responsibilities`, dto);
  }

  updateResponsibility(id: string, dto: any): Observable<GovernanceResponsibility> {
    return this.http.patch<GovernanceResponsibility>(`${this.API_URL}/api/governance/responsibilities/${id}`, dto);
  }

  updateResponsibilityStatus(id: string, status: string): Observable<GovernanceResponsibility> {
    const params = new HttpParams().set('status', status);
    return this.http.patch<GovernanceResponsibility>(
      `${this.API_URL}/api/governance/responsibilities/${id}/status`, null, { params }
    );
  }

  deleteResponsibility(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/governance/responsibilities/${id}`);
  }

  getUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/api/users`);
  }
  uploadDocumentFile(id: string, file: File): Observable<GovernanceDocument> {
  const formData = new FormData();
  formData.append('file', file);
  return this.http.post<GovernanceDocument>(
    `${this.API_URL}/api/governance/documents/${id}/upload`, formData
  );
}
}