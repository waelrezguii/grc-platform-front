import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Report, ReportPage, ReportRequestDTO, ReportStatus, ReportType } from '../models/report.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private base = `${environment.apiUrl}/api/reports`;

  constructor(private http: HttpClient) {}

  findAll(filters: {
    type?: ReportType;
    status?: ReportStatus;
    assessmentId?: string;
    organisationId?: string;
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
  }): Observable<ReportPage> {
    let params = new HttpParams()
      .set('page', filters.page ?? 0)
      .set('size', filters.size ?? 20)
      .set('sortBy', filters.sortBy ?? 'createdAt')
      .set('sortDir', filters.sortDir ?? 'desc');

    if (filters.type)           params = params.set('type', filters.type);
    if (filters.status)         params = params.set('status', filters.status);
    if (filters.assessmentId)   params = params.set('assessmentId', filters.assessmentId);
    if (filters.organisationId) params = params.set('organisationId', filters.organisationId);

    return this.http.get<ReportPage>(this.base, { params });
  }

  findById(id: string): Observable<Report> {
    return this.http.get<Report>(`${this.base}/${id}`);
  }

  generate(request: ReportRequestDTO): Observable<Report> {
    return this.http.post<Report>(`${this.base}/generate`, request);
  }

  regenerate(id: string): Observable<Report> {
    return this.http.post<Report>(`${this.base}/${id}/regenerate`, {});
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.base}/${id}`);
  }

  /** Extract PDF download URL from payload */
  getPdfUrl(report: Report): string | null {
    if (!report.payload) return null;
    // Try common payload keys
    return report.payload['pdfUrl']
      ?? report.payload['url']
      ?? report.payload['fileUrl']
      ?? report.payload['path']
      ?? null;
  }
}