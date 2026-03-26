import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Asset, AssetPage, AssetCategory, AssetType } from '../models/asset.model';

@Injectable({ providedIn: 'root' })
export class AssetService {

  private readonly API_URL = 'http://localhost:8080';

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
}