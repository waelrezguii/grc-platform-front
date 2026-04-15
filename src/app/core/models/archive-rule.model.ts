export type ArchivableEntityType =
  | 'VULNERABILITY'
  | 'RISK_SCENARIO'
  | 'TREATMENT_PLAN'
  | 'AUDIT_CAMPAIGN'
  | 'COMPLIANCE_EVALUATION';

/** Valid trigger statuses per entity type (for dynamic dropdown filtering in the UI) */
export const TRIGGER_STATUSES: Record<ArchivableEntityType, string[]> = {
  VULNERABILITY:          ['OPEN', 'IN_TREATMENT', 'RESOLVED', 'ACCEPTED'],
  RISK_SCENARIO:          ['DRAFT', 'UNDER_REVIEW', 'VALIDATED', 'ARCHIVED'],
  TREATMENT_PLAN:         ['DRAFT', 'APPROVED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
  AUDIT_CAMPAIGN:         ['PLANNED', 'IN_PROGRESS', 'UNDER_REVIEW', 'COMPLETED', 'CANCELLED'],
  COMPLIANCE_EVALUATION:  ['PLANNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
};

/** Maps ArchiveRuleResponseDTO */
export interface ArchiveRule {
  id: string;
  entityType: ArchivableEntityType;
  triggerStatus: string;
  delayDays: number;
  description?: string;
  enabled: boolean;
  lastRunAt?: string;       // LocalDateTime → ISO string
  lastRunArchived?: number; // count from last run
  createdAt: string;
  updatedAt: string;
}

/** Request body for POST /api/archive-rules/unarchive */
export interface UnarchiveRequest {
  entityType: ArchivableEntityType;
  entityId: string;
}

/** Request body for POST/PATCH /api/archive-rules */
export interface ArchiveRuleRequest {
  entityType: ArchivableEntityType;
  triggerStatus: string;
  delayDays: number;        // minimum 1
  description?: string;
  enabled?: boolean;        // defaults to true on backend
}
