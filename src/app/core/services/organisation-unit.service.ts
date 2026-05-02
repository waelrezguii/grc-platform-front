import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { OrganisationUnit, UnitType } from '../models/organisation-unit.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OrganisationUnitService {
  private apiUrl = `${environment.orgApiUrl}/api/organisation-units`;

  constructor(private http: HttpClient) { }

  getAllUnits(): Observable<OrganisationUnit[]> {
    return this.http.get<OrganisationUnit[]>(`${this.apiUrl}/flat`).pipe(
      catchError(error => {
        console.error('Error loading organisation units:', error);
        // Return demo data as fallback
        return of(this.getDemoOrganisationUnits());
      })
    );
  }

  getUnitById(id: number): Observable<OrganisationUnit> {
    return this.http.get<OrganisationUnit>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        console.error('Error loading organisation unit:', error);
        // Return demo data as fallback
        return of(this.getDemoOrganisationUnit(id));
      })
    );
  }

  getRootUnits(): Observable<OrganisationUnit[]> {
    return this.http.get<OrganisationUnit[]>(`${this.apiUrl}/roots`).pipe(
      catchError(error => {
        console.error('Error loading root organisation units:', error);
        // Return demo data as fallback
        return of(this.getDemoRootOrganisationUnits());
      })
    );
  }

  getChildren(id: number): Observable<OrganisationUnit[]> {
    return this.http.get<OrganisationUnit[]>(`${this.apiUrl}/${id}/children`).pipe(
      catchError(error => {
        console.error('Error loading organisation unit children:', error);
        // Return demo data as fallback
        return of(this.getDemoChildren(id));
      })
    );
  }

  getAllChildren(id: number): Observable<OrganisationUnit[]> {
    return this.http.get<OrganisationUnit[]>(`${this.apiUrl}/${id}/all-children`).pipe(
      catchError(error => {
        console.error('Error loading all organisation unit children:', error);
        // Return demo data as fallback
        return of(this.getDemoAllChildren(id));
      })
    );
  }

  getAncestors(id: number): Observable<OrganisationUnit[]> {
    return this.http.get<OrganisationUnit[]>(`${this.apiUrl}/${id}/ancestors`).pipe(
      catchError(error => {
        console.error('Error loading organisation unit ancestors:', error);
        // Return demo data as fallback
        return of(this.getDemoAncestors(id));
      })
    );
  }

  searchByName(name: string): Observable<OrganisationUnit[]> {
    return this.http.get<OrganisationUnit[]>(`${this.apiUrl}/search?name=${encodeURIComponent(name)}`).pipe(
      catchError(error => {
        console.error('Error searching organisation units:', error);
        // Return demo data as fallback
        return of([]);
      })
    );
  }

  getByType(type: UnitType): Observable<OrganisationUnit[]> {
    return this.http.get<OrganisationUnit[]>(`${this.apiUrl}/by-type?type=${type}`).pipe(
      catchError(error => {
        console.error('Error loading organisation units by type:', error);
        // Return demo data as fallback
        return of(this.getDemoOrganisationUnitsByType(type));
      })
    );
  }

  createUnit(unit: OrganisationUnit): Observable<OrganisationUnit> {
    return this.http.post<OrganisationUnit>(`${this.apiUrl}`, unit).pipe(
      catchError(error => {
        console.error('Error creating organisation unit:', error);
        throw error; // Re-throw for create operations
      })
    );
  }

  updateUnit(id: number, unit: OrganisationUnit): Observable<OrganisationUnit> {
    return this.http.put<OrganisationUnit>(`${this.apiUrl}/${id}`, unit).pipe(
      catchError(error => {
        console.error('Error updating organisation unit:', error);
        throw error; // Re-throw for update operations
      })
    );
  }

  deleteUnit(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        console.error('Error deleting organisation unit:', error);
        throw error; // Re-throw for delete operations
      })
    );
  }

  // Helper methods
  buildTree(units: OrganisationUnit[]): OrganisationUnit[] {
    const unitMap = new Map<number, OrganisationUnit>();
    const rootUnits: OrganisationUnit[] = [];

    // Create a map of all units
    units.forEach(unit => {
      unit.children = [];
      unitMap.set(unit.id!, unit);
    });

    // Build the tree
    units.forEach(unit => {
      if (unit.parentId && unitMap.has(unit.parentId)) {
        const parent = unitMap.get(unit.parentId)!;
        if (!parent.children) {
          parent.children = [];
        }
        parent.children.push(unit);
      } else {
        rootUnits.push(unit);
      }
    });

    return rootUnits;
  }

  // Get options for dropdowns - returns all units flattened
  getOptionsForDropdown(): Observable<OrganisationUnit[]> {
    return this.getAllUnits();
  }

  // Get child options for cascading dropdowns
  getChildOptions(parentId: number): Observable<OrganisationUnit[]> {
    return this.getChildren(parentId);
  }

  // Get full path (breadcrumb) for a unit
  getFullPath(unit: OrganisationUnit): string {
    if (!unit.parent) {
      return unit.name;
    }
    return this.getFullPath(unit.parent) + ' > ' + unit.name;
  }

  // Demo data methods
  private getDemoOrganisationUnits(): OrganisationUnit[] {
    return [
      {
        id: 1,
        name: 'Direction Centrale Demo',
        type: UnitType.DIRECTION_CENTRALE,
        description: 'Demo Direction Centrale',
        code: 'DC001',
        sortOrder: 1,
        level: 0,
        parentId: undefined,
        parent: undefined,
        children: []
      },
      {
        id: 2,
        name: 'Direction Demo',
        type: UnitType.DIRECTION,
        description: 'Demo Direction',
        code: 'D001',
        sortOrder: 1,
        level: 1,
        parentId: 1,
        parent: {
          id: 1,
          name: 'Direction Centrale Demo',
          type: UnitType.DIRECTION_CENTRALE,
          description: 'Demo Direction Centrale',
          code: 'DC001',
          sortOrder: 1,
          level: 0,
          parentId: undefined,
          parent: undefined,
          children: []
        },
        children: []
      }
    ];
  }

  private getDemoOrganisationUnit(id: number): OrganisationUnit {
    return {
      id: id,
      name: `Demo Unit ${id}`,
      type: UnitType.DIRECTION_CENTRALE,
      description: `Demo description for unit ${id}`,
      code: `D${id}`,
      sortOrder: id,
      level: 0,
      parentId: undefined,
      parent: undefined,
      children: []
    };
  }

  private getDemoRootOrganisationUnits(): OrganisationUnit[] {
    return [
      {
        id: 1,
        name: 'Direction Centrale 1',
        type: UnitType.DIRECTION_CENTRALE,
        description: 'Direction Centrale 1',
        code: 'DC001',
        sortOrder: 1,
        level: 0,
        parentId: undefined,
        parent: undefined,
        children: []
      },
      {
        id: 2,
        name: 'Direction Centrale 2',
        type: UnitType.DIRECTION_CENTRALE,
        description: 'Direction Centrale 2',
        code: 'DC002',
        sortOrder: 2,
        level: 0,
        parentId: undefined,
        parent: undefined,
        children: []
      },
      {
        id: 3,
        name: 'Direction Centrale 3',
        type: UnitType.DIRECTION_CENTRALE,
        description: 'Direction Centrale 3',
        code: 'DC003',
        sortOrder: 3,
        level: 0,
        parentId: undefined,
        parent: undefined,
        children: []
      }
    ];
  }

  private getDemoChildren(parentId: number): OrganisationUnit[] {
    return [
      {
        id: parentId * 10 + 1,
        name: `Direction ${parentId}-1`,
        type: UnitType.DIRECTION,
        description: `Direction unit of ${parentId}`,
        code: `D${parentId}-1`,
        sortOrder: 1,
        level: 1,
        parentId: parentId,
        parent: undefined,
        children: []
      },
      {
        id: parentId * 10 + 2,
        name: `Direction ${parentId}-2`,
        type: UnitType.DIRECTION,
        description: `Direction unit of ${parentId}`,
        code: `D${parentId}-2`,
        sortOrder: 2,
        level: 1,
        parentId: parentId,
        parent: undefined,
        children: []
      },
      {
        id: parentId * 10 + 3,
        name: `Direction ${parentId}-3`,
        type: UnitType.DIRECTION,
        description: `Direction unit of ${parentId}`,
        code: `D${parentId}-3`,
        sortOrder: 3,
        level: 1,
        parentId: parentId,
        parent: undefined,
        children: []
      }
    ];
  }

  private getDemoAllChildren(parentId: number): OrganisationUnit[] {
    return this.getDemoChildren(parentId);
  }

  private getDemoAncestors(id: number): OrganisationUnit[] {
    return [
      {
        id: Math.floor(id / 10),
        name: `Parent Demo Unit of ${id}`,
        type: UnitType.DIRECTION_CENTRALE,
        description: `Demo parent unit of ${id}`,
        code: `PD${id}`,
        sortOrder: 1,
        level: 0,
        parentId: undefined,
        parent: undefined,
        children: []
      }
    ];
  }

  private getDemoOrganisationUnitsByType(type: UnitType): OrganisationUnit[] {
    return [
      {
        id: 1,
        name: `Demo ${type} Unit`,
        type: type,
        description: `Demo ${type} unit`,
        code: `${type}001`,
        sortOrder: 1,
        level: 0,
        parentId: undefined,
        parent: undefined,
        children: []
      }
    ];
  }
}