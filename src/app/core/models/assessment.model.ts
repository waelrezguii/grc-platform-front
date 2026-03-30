export interface Organisation {
  id: string;
  code: string;
  name: string;
  description?: string;
  level?: string;
  sortOrder?: number;
}

export interface AppUser {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  role: string;
}

export interface Assessment {
  id: string;
  title: string;
  description?: string;
  organisationId?: string;
  startDate: string;
  endDate?: string;
  riskOwnerId?: string;
  treatmentStrategy?: string;
  treatmentNotes?: string;
  status?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AssessmentPage {
  content: Assessment[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}