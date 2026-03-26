import { ComplianceRequirement } from './compliance-requirement.model';

export interface ComplianceFramework {
  id?: number;
  name: string;
  description?: string;
  standard: string;
  version?: string;
  issueDate?: Date | string;
  requirements?: ComplianceRequirement[];
  createdAt?: Date | string;
  updatedAt?: Date | string;
} 