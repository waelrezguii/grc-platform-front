import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';

/**
 * Base service class providing common CRUD operations and error handling
 * Reduces code duplication across entity-specific services
 */
@Injectable()
export abstract class BaseService<T> {
  protected apiUrl = environment.apiUrl;
  protected useMockData = false;

  constructor(protected http: HttpClient) {}

  /**
   * Get the base endpoint for this service
   * Must be implemented by concrete services
   */
  protected abstract getBaseEndpoint(): string;

  /**
   * Get entity name for logging and error messages
   * Can be overridden by concrete services
   */
  protected getEntityName(): string {
    return this.constructor.name.replace('Service', '').toLowerCase();
  }

  // CRUD Operations

  /**
   * Get all entities
   */
  getAll(): Observable<T[]> {
    return this.http.get<T[]>(`${this.apiUrl}/${this.getBaseEndpoint()}`).pipe(
      catchError(error => {
        console.warn(`Error fetching ${this.getEntityName()}s from API, using mock data:`, error);
        if (this.useMockData) {
          return of(this.getMockData());
        }
        return throwError(() => error);
      })
    );
  }

  /**
   * Get entity by ID
   */
  getById(id: number): Observable<T | null> {
    return this.http.get<T>(`${this.apiUrl}/${this.getBaseEndpoint()}/${id}`).pipe(
      map(response => response as T),
      catchError(error => {
        console.warn(`Error fetching ${this.getEntityName()} ${id} from API, using mock data:`, error);
        if (this.useMockData) {
          const mockData = this.getMockData();
          const entity = mockData.find((item: any) => item.id === id);
          return of(entity || null);
        }
        return throwError(() => error);
      })
    );
  }

  /**
   * Create new entity
   */
  create(entity: Partial<T>): Observable<T> {
    return this.http.post<T>(`${this.apiUrl}/${this.getBaseEndpoint()}`, entity).pipe(
      catchError(error => {
        console.warn(`Error creating ${this.getEntityName()}, using mock data:`, error);
        if (this.useMockData) {
          const mockEntity = {
            ...entity,
            id: this.generateMockId(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          } as T;
          console.log(`Created mock ${this.getEntityName()}:`, mockEntity);
          return of(mockEntity);
        }
        return throwError(() => error);
      })
    );
  }

  /**
   * Update existing entity
   */
  update(id: number, entity: Partial<T>): Observable<T> {
    return this.http.put<T>(`${this.apiUrl}/${this.getBaseEndpoint()}/${id}`, entity).pipe(
      catchError(error => {
        console.warn(`Error updating ${this.getEntityName()} ${id}, using mock data:`, error);
        if (this.useMockData) {
          const mockEntity = {
            ...entity,
            id: id,
            updatedAt: new Date().toISOString()
          } as T;
          console.log(`Updated mock ${this.getEntityName()}:`, mockEntity);
          return of(mockEntity);
        }
        return throwError(() => error);
      })
    );
  }

  /**
   * Delete entity
   */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${this.getBaseEndpoint()}/${id}`).pipe(
      catchError(error => {
        console.warn(`Error deleting ${this.getEntityName()} ${id}:`, error);
        return throwError(() => error);
      })
    );
  }

  // Utility Methods

  /**
   * Generic POST method for custom endpoints
   */
  protected post<U>(endpoint: string, data: any): Observable<U> {
    return this.http.post<U>(`${this.apiUrl}/${this.getBaseEndpoint()}/${endpoint}`, data).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  /**
   * Generic GET method for custom endpoints
   */
  protected get<U>(endpoint: string): Observable<U> {
    return this.http.get<U>(`${this.apiUrl}/${this.getBaseEndpoint()}/${endpoint}`).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  /**
   * Generic PUT method for custom endpoints
   */
  protected put<U>(endpoint: string, data: any): Observable<U> {
    return this.http.put<U>(`${this.apiUrl}/${this.getBaseEndpoint()}/${endpoint}`, data).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  /**
   * Generic DELETE method for custom endpoints
   */
  protected deleteCustom<U>(endpoint: string): Observable<U> {
    return this.http.delete<U>(`${this.apiUrl}/${this.getBaseEndpoint()}/${endpoint}`).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  /**
   * Handle HTTP errors consistently
   */
  protected handleError(error: any): Observable<never> {
    console.error(`Error in ${this.getEntityName()} service:`, error);
    return throwError(() => error);
  }

  /**
   * Generate mock ID for testing
   */
  protected generateMockId(): number {
    return Math.floor(Math.random() * 1000) + 1;
  }

  /**
   * Get mock data for testing
   * Should be overridden by concrete services
   */
  protected getMockData(): T[] {
    return [];
  }

  /**
   * Validate entity before operations
   * Can be overridden by concrete services for specific validation logic
   */
  protected validateEntity(entity: Partial<T>): boolean {
    return entity !== null && entity !== undefined;
  }

  /**
   * Transform entity for API submission
   * Can be overridden by concrete services for specific transformation logic
   */
  protected transformForApi(entity: Partial<T>): any {
    return entity;
  }

  /**
   * Transform API response to entity
   * Can be overridden by concrete services for specific transformation logic
   */
  protected transformFromApi(response: any): T {
    return response as T;
  }
}