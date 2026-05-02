import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  AuditCampaign, AuditCampaignPage, AuditChecklistItem,
  AuditFinding, AuditFindingPage,
  AuditRecommendation, AuditRecommendationPage,
  AuditLog, AuditLogPage, AuditType, ChainIntegrityResult
} from '../models/audit.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuditService {

  private readonly API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // ── Campaigns ──
  getCampaigns(page = 0, size = 20): Observable<AuditCampaignPage> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<AuditCampaignPage>(`${this.API_URL}/api/audit-campaigns`, { params });
  }

  createCampaign(dto: any): Observable<AuditCampaign> {
    return this.http.post<AuditCampaign>(`${this.API_URL}/api/audit-campaigns`, dto);
  }

  updateCampaign(id: string, dto: any): Observable<AuditCampaign> {
    return this.http.patch<AuditCampaign>(`${this.API_URL}/api/audit-campaigns/${id}`, dto);
  }

  startCampaign(id: string): Observable<AuditCampaign> {
    return this.http.post<AuditCampaign>(`${this.API_URL}/api/audit-campaigns/${id}/start`, {});
  }

  submitCampaign(id: string): Observable<AuditCampaign> {
    return this.http.post<AuditCampaign>(`${this.API_URL}/api/audit-campaigns/${id}/submit`, {});
  }

  completeCampaign(id: string): Observable<AuditCampaign> {
    return this.http.post<AuditCampaign>(`${this.API_URL}/api/audit-campaigns/${id}/complete`, {});
  }

  cancelCampaign(id: string): Observable<AuditCampaign> {
    return this.http.post<AuditCampaign>(`${this.API_URL}/api/audit-campaigns/${id}/cancel`, {});
  }

  deleteCampaign(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/audit-campaigns/${id}`);
  }

  // ── Checklist ──
  getChecklist(campaignId: string): Observable<AuditChecklistItem[]> {
    return this.http.get<AuditChecklistItem[]>(`${this.API_URL}/api/audit-campaigns/${campaignId}/checklist`);
  }

  addChecklistItem(campaignId: string, dto: any): Observable<AuditChecklistItem> {
    return this.http.post<AuditChecklistItem>(`${this.API_URL}/api/audit-campaigns/${campaignId}/checklist`, dto);
  }

  updateChecklistItem(campaignId: string, itemId: string, dto: any): Observable<AuditChecklistItem> {
    return this.http.patch<AuditChecklistItem>(`${this.API_URL}/api/audit-campaigns/${campaignId}/checklist/${itemId}`, dto);
  }

  deleteChecklistItem(campaignId: string, itemId: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/audit-campaigns/${campaignId}/checklist/${itemId}`);
  }

  // ── Findings ──
  getFindings(page = 0, size = 20): Observable<AuditFindingPage> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<AuditFindingPage>(`${this.API_URL}/api/audit-findings`, { params });
  }

  createFinding(dto: any): Observable<AuditFinding> {
    return this.http.post<AuditFinding>(`${this.API_URL}/api/audit-findings`, dto);
  }

  updateFinding(id: string, dto: any): Observable<AuditFinding> {
    return this.http.patch<AuditFinding>(`${this.API_URL}/api/audit-findings/${id}`, dto);
  }

  updateFindingStatus(id: string, status: string): Observable<AuditFinding> {
    const params = new HttpParams().set('status', status);
    return this.http.patch<AuditFinding>(`${this.API_URL}/api/audit-findings/${id}/status`, null, { params });
  }

  deleteFinding(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/audit-findings/${id}`);
  }

  // ── Recommendations ──
  getRecommendations(page = 0, size = 20): Observable<AuditRecommendationPage> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<AuditRecommendationPage>(`${this.API_URL}/api/audit-recommendations`, { params });
  }

  createRecommendation(dto: any): Observable<AuditRecommendation> {
    return this.http.post<AuditRecommendation>(`${this.API_URL}/api/audit-recommendations`, dto);
  }

  updateRecommendation(id: string, dto: any): Observable<AuditRecommendation> {
    return this.http.patch<AuditRecommendation>(`${this.API_URL}/api/audit-recommendations/${id}`, dto);
  }

  updateRecommendationStatus(id: string, status: string): Observable<AuditRecommendation> {
    const params = new HttpParams().set('status', status);
    return this.http.patch<AuditRecommendation>(`${this.API_URL}/api/audit-recommendations/${id}/status`, null, { params });
  }

  deleteRecommendation(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/audit-recommendations/${id}`);
  }

  // ── Audit Logs ──
  getAuditLogs(page = 0, size = 50): Observable<AuditLogPage> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sortBy', 'createdAt')
      .set('sortDir', 'desc');
    return this.http.get<AuditLogPage>(`${this.API_URL}/api/audit-logs`, { params });
  }

  verifyChainIntegrity(): Observable<ChainIntegrityResult> {
    return this.http.get<ChainIntegrityResult>(`${this.API_URL}/api/audit-logs/verify`);
  }

  // ── Types ──
  getAuditTypes(): Observable<AuditType[]> {
    return this.http.get<AuditType[]>(`${this.API_URL}/api/audit-types`);
  }

  getUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/api/users`);
  }
}