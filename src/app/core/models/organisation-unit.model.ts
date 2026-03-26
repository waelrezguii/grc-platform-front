export enum UnitType {
  CONSEIL = 'CONSEIL',
  DG = 'DG',
  DIRECTION_CENTRALE = 'DIRECTION_CENTRALE',
  DIRECTION = 'DIRECTION',
  POLE = 'POLE',
  BRANCHE = 'BRANCHE',
  ENTITE = 'ENTITE',
  ORGANE = 'ORGANE'
}

export interface OrganisationUnit {
  id?: number;
  name: string;
  type: UnitType;
  description?: string;
  parentId?: number;
  parent?: OrganisationUnit;
  children?: OrganisationUnit[];
  code?: string;
  level?: number;
  sortOrder?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface OrganisationUnitTree extends OrganisationUnit {
  children?: OrganisationUnitTree[];
  expanded?: boolean;
  hasChildren?: boolean;
}

