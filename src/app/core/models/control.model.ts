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
}

export interface ControlPage {
  content: Control[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}