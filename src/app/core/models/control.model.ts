export type ControlFormalism  = 'FORMAL' | 'NON_FORMAL';
export type ControlNature     = 'PREVENTIF' | 'DETECTIF' | 'CORRECTIF';
export type ControlTiming     = 'AUTOMATIQUE' | 'SEMI_AUTOMATIQUE' | 'MANUEL';
export type ControlPerformance = 'PERFORMANT' | 'MOYENNEMENT_PERFORMANT' | 'NON_PERFORMANT';
export type ControlEfficacy   = 'EFFICACE' | 'INSUFFISANT' | 'INEXISTANT';

export interface ControlCategory {
  id: string;
  name: string;
  description?: string;
}

export interface ControlType {
  id: string;
  name: string;
  description?: string;
}

export interface Control {
  id: string;
  isoReference?: string;
  title: string;
  description?: string;
  category?: ControlCategory;
  categoryId?: string;
  type?: ControlType;
  typeId?: string;
  effectiveness?: string;
  status?: string;
  assetId?: string;
  scenarioIds?: string[];
  nextReviewDate?: string;
  lastReviewDate?: string;
  implementationNotes?: string;
  evidenceUrl?: string;
  createdAt: string;
  updatedAt: string;
  owner?: { id: string; firstname: string; lastname: string; email: string };
  scope?: string;
  scenarios?: { id: string; name: string }[];
  validatedBy?: string;
  validatedAt?: string;
  formalism?: ControlFormalism;
  nature?: ControlNature;
  timing?: ControlTiming;
  tracabilite?: boolean;
  conformite4Yeux?: boolean;
  performance?: ControlPerformance;
  efficacy?: ControlEfficacy;
}

export interface ControlPage {
  content: Control[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}