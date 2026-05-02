import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  VulnerabilityScanner,
  VulnerabilityScannerRequest,
  ScannerSyncLog
} from '../models/scanner.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ScannerService {

  private readonly base = `${environment.apiUrl}/api/scanners`;

  constructor(private http: HttpClient) {}

  /** GET /api/scanners */
  getAll(): Observable<VulnerabilityScanner[]> {
    return this.http.get<VulnerabilityScanner[]>(this.base);
  }

  /** POST /api/scanners */
  create(dto: VulnerabilityScannerRequest): Observable<VulnerabilityScanner> {
    return this.http.post<VulnerabilityScanner>(this.base, dto);
  }

  /** PATCH /api/scanners/{id} */
  update(id: string, dto: Partial<VulnerabilityScannerRequest>): Observable<VulnerabilityScanner> {
    return this.http.patch<VulnerabilityScanner>(`${this.base}/${id}`, dto);
  }

  /** DELETE /api/scanners/{id} */
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  /** POST /api/scanners/{id}/sync → returns the resulting ScannerSyncLog */
  sync(id: string): Observable<ScannerSyncLog> {
    return this.http.post<ScannerSyncLog>(`${this.base}/${id}/sync`, {});
  }

  /** GET /api/scanners/{id}/logs */
  getLogs(id: string): Observable<ScannerSyncLog[]> {
    return this.http.get<ScannerSyncLog[]>(`${this.base}/${id}/logs`);
  }

  /** GET /api/scanners/logs — all scanners' logs */
  getAllLogs(): Observable<ScannerSyncLog[]> {
    return this.http.get<ScannerSyncLog[]>(`${this.base}/logs`);
  }
}
