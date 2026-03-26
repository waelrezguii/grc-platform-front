export enum AssessmentStatus {
  COMPLIANT = 'COMPLIANT',
  NON_COMPLIANT = 'NON_COMPLIANT',
  NOT_EVALUATED = 'NOT_EVALUATED'
}

export interface ComplianceAssessment {
  id?: number;
  requirementId: number;
  assessorId: number;
  assessorName?: string;
  status: AssessmentStatus;
  maturityLevel: number;
  notes: string;
  date: string;
  createdAt?: string;
  updatedAt?: string;
  requirementName?: string;
  frameworkId?: number;
  frameworkName?: string;
} 