import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  User, CreateUserRequest, UpdateUserRequest,
  Role, Permission
} from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {

  private readonly API_URL = 'http://localhost:8080';

  constructor(private http: HttpClient) {}

  // ── Users ──────────────────────────────────────────────
  getAll(): Observable<User[]> {
    return this.http.get<User[]>(`${this.API_URL}/api/users`);
  }

  create(dto: CreateUserRequest): Observable<User> {
    return this.http.post<User>(`${this.API_URL}/api/users/`, dto);
  }

  update(dto: UpdateUserRequest): Observable<any> {
    return this.http.patch(`${this.API_URL}/api/users/`, dto);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/api/users/${id}`);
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
}