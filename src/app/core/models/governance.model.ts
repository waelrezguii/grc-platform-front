export interface PolicyType {
  id: string;
  name: string;
  description?: string;
}

export interface DocumentType {
  id: string;
  name: string;
  description?: string;
}

export interface GovernancePolicy {
  id: string;
  title: string;
  description?: string;
  policyType?: PolicyType;
  version?: string;
  effectiveDate?: string;
  expiryDate?: string;
  status?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: any;
}

export interface GovernancePolicyPage {
  content: GovernancePolicy[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface GovernanceDocument {
  id: string;
  title: string;
  description?: string;
  documentType?: DocumentType;
  version?: string;
  fileUrl?: string;
  fileSize?: number;
  mimeType?: string;
  linkedPolicyId?: string;
  status?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: any;
}

export interface GovernanceDocumentPage {
  content: GovernanceDocument[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface GovernanceResponsibility {
  id: string;
  title: string;
  description?: string;
  responsibilityType?: any;
  assignee?: any;
  scope?: string;
  startDate?: string;
  endDate?: string;
  status?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GovernanceResponsibilityPage {
  content: GovernanceResponsibility[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}