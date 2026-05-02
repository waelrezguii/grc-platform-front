import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  UserResponse, RegisterRequest,
  UpdateUserRequest, Role, Permission
} from '../models/user.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class UserService {

  private readonly API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // ── Users ──────────────────────────────────────────────
  getAll(): Observable<UserResponse[]> {
    return this.http.get<UserResponse[]>(`${this.API_URL}/api/users`);
  }

  create(dto: RegisterRequest): Observable<UserResponse> {
    return this.http.post<UserResponse>(`${this.API_URL}/api/users/`, dto);
  }

  update(dto: UpdateUserRequest): Observable<any> {
    return this.http.patch(`${this.API_URL}/api/users/`, dto);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/users/${id}`);
  }

  toggleStatus(id: string, active: boolean): Observable<UserResponse> {
    return this.http.patch<UserResponse>(`${this.API_URL}/api/users/${id}/status?active=${active}`, {});
  }

  toggleMfa(id: string, enabled: boolean): Observable<UserResponse> {
    return this.http.patch<UserResponse>(`${this.API_URL}/api/users/${id}/mfa?enabled=${enabled}`, {});
  }

  removeRole(email: string): Observable<any> {
    return this.http.post(`${this.API_URL}/api/users/${email}/remove-role`, {});
  }

  removePermissions(email: string, permissions: string[]): Observable<any> {
    return this.http.post(`${this.API_URL}/api/users/${email}/remove-permissions`, permissions);
  }

  changeGrade(email: string, gradeId: string): Observable<any> {
    return this.http.post(`${this.API_URL}/api/users/${email}/change-grade/${gradeId}`, {});
  }

  // ── Roles ──────────────────────────────────────────────
  getRoles(): Observable<Role[]> {
    return this.http.get<Role[]>(`${this.API_URL}/api/roles`);
  }

  // ── Permissions ────────────────────────────────────────
  getPermissions(): Observable<Permission[]> {
    return this.http.get<Permission[]>(`${this.API_URL}/api/permissions`);
  }
  changePassword(email: string, newPassword: string): Observable<any> {
    return this.http.post(`${this.API_URL}/api/auth/change-password`, {
      email,
      newPassword
    });
  }
}