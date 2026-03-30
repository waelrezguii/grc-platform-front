export type ReportType =
  | 'ASSESSMENT_SUMMARY'
  | 'RISK_MATRIX'
  | 'TREATMENT_STATUS'
  | 'CONTROL_EFFECTIVENESS'
  | 'VULNERABILITY_SUMMARY'
  | 'EXECUTIVE_SUMMARY';

export type ReportStatus = 'GENERATING' | 'READY' | 'FAILED';

export interface UserSummaryDTO {
  id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
}

export interface Report {
  id: string;
  title: string;
  type: ReportType;
  status: ReportStatus;
  assessmentId?: string;
  organisationId?: string;
  payload?: Record<string, any>; // contains PDF URL when READY
  generatedBy?: UserSummaryDTO;
  generatedAt?: string;
  errorMessage?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ReportPage {
  content: Report[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export interface ReportRequestDTO {
  type: ReportType;
  assessmentId?: string;
  organisationId?: string;
  title?: string;
}