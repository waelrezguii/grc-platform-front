import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Asset, AssetPage, AssetCategory, AssetType, AssetIncident, LifecycleStatus } from '../models/asset.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AssetService {

  private readonly API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getAll(page = 0, size = 20): Observable<AssetPage> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<AssetPage>(`${this.API_URL}/api/assets`, { params });
  }

  create(dto: any): Observable<Asset> {
    return this.http.post<Asset>(`${this.API_URL}/api/assets`, dto);
  }

  update(id: string, dto: any): Observable<Asset> {
    return this.http.patch<Asset>(`${this.API_URL}/api/assets/${id}`, dto);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/assets/${id}`);
  }

  getHistory(id: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/api/assets/${id}/history`);
  }

  getCategories(): Observable<AssetCategory[]> {
    return this.http.get<AssetCategory[]>(`${this.API_URL}/api/asset-categories`);
  }

  getTypes(): Observable<AssetType[]> {
    return this.http.get<AssetType[]>(`${this.API_URL}/api/asset-types`);
  }

  lifecycle(id: string, status: LifecycleStatus): Observable<Asset> {
    const params = new HttpParams().set('status', status);
    return this.http.post<Asset>(`${this.API_URL}/api/assets/${id}/lifecycle`, null, { params });
  }

  getExpiring(withinDays = 30): Observable<Asset[]> {
    const params = new HttpParams().set('withinDays', withinDays);
    return this.http.get<Asset[]>(`${this.API_URL}/api/assets/expiring`, { params });
  }

  getOverdue(): Observable<Asset[]> {
    return this.http.get<Asset[]>(`${this.API_URL}/api/assets/overdue`);
  }

  getIncidents(assetId: string): Observable<AssetIncident[]> {
    return this.http.get<AssetIncident[]>(`${this.API_URL}/api/assets/${assetId}/incidents`);
  }

  createIncident(assetId: string, dto: any): Observable<AssetIncident> {
    return this.http.post<AssetIncident>(`${this.API_URL}/api/assets/${assetId}/incidents`, dto);
  }

  updateIncident(assetId: string, incidentId: string, dto: any): Observable<AssetIncident> {
    return this.http.patch<AssetIncident>(`${this.API_URL}/api/assets/${assetId}/incidents/${incidentId}`, dto);
  }

  deleteIncident(assetId: string, incidentId: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/assets/${assetId}/incidents/${incidentId}`);
  }
}