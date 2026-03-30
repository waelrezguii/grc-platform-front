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
  scenarioId?: string;
  nextReviewDate?: string;
  lastReviewDate?: string;
  implementationNotes?: string;
  evidenceUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ControlPage {
  content: Control[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}