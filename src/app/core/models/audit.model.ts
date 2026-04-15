export interface AuditType {
  id: string;
  name: string;
  description?: string;
}

export interface AuditCampaign {
  id: string;
  title: string;
  description?: string;
  auditType?: AuditType;
  auditTypeId?: string;
  scope?: string;
  auditor?: any;
  auditorId?: string;
  auditee?: any;
  auditeeId?: string;
  plannedStartDate?: string;
  plannedEndDate?: string;
  status?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditCampaignPage {
  content: AuditCampaign[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface AuditChecklistItem {
  id: string;
  category?: string;
  question: string;
  expectedEvidence?: string;
  result?: string;
  actualEvidence?: string;
  comment?: string;
}

export interface AuditFinding {
  id: string;
  campaignId: string;
  title: string;
  description?: string;
  findingType: string;
  severity: string;
  category?: string;
  evidence?: string;
  recommendation?: string;
  status?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditFindingPage {
  content: AuditFinding[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface AuditRecommendation {
  id: string;
  campaignId: string;
  findingId?: string;
  title: string;
  description?: string;
  priority: string;
  assigneeId?: string;
  assignee?: any;
  dueDate?: string;
  status?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditRecommendationPage {
  content: AuditRecommendation[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export type AuditLogOriginType = 'MANUAL' | 'BATCH' | 'API';

export interface ChainIntegrityResult {
  intact: boolean;
  firstTamperedId?: string;
}

export interface AuditLog {
  id: string;
  userId?: string;
  entityType?: string;
  entityId?: string;
  action?: string;
  success?: boolean;
  originType?: AuditLogOriginType;
  hash?: string;
  previousHash?: string;
  createdAt: string;
}

export interface AuditLogPage {
  content: AuditLog[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}