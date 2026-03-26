// Define string literal types for better type safety
export type AuditTypeString = 'INTERNAL' | 'EXTERNAL' | 'COMPLIANCE' | 'CERTIFICATION' | 'FOLLOW_UP';
export type AuditStatusString = 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELED' | 'DELAYED';

// Restore enums for backward compatibility
export enum AuditType {
  INTERNAL = 'INTERNAL',
  EXTERNAL = 'EXTERNAL',
  COMPLIANCE = 'COMPLIANCE',
  CERTIFICATION = 'CERTIFICATION',
  FOLLOW_UP = 'FOLLOW_UP'
}

export enum AuditStatus {
  PLANNED = 'PLANNED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELED = 'CANCELED',
  DELAYED = 'DELAYED'
}

export interface Audit {
  id?: number;
  title: string;
  description?: string;
  type: string;
  status: string;
  startDate?: Date | string;
  endDate?: Date | string;
  auditorName?: string;
  auditorOrganization?: string;
  scope?: string;
  findings?: AuditFinding[];
  schedules?: AuditSchedule[];
  controlIds?: number[];  // IDs of associated controls
  controls?: { id: number, name: string }[];  // Associated controls
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface AuditFinding {
  id?: number;
  auditId: number;
  title: string;
  description: string;
  severity: string;
  status: string;
  recommendedAction?: string;
  dueDate?: Date | string;
  assignedTo?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface AuditSchedule {
  id?: number;
  auditId: number;
  scheduledDate: Date | string;
  notificationSent: boolean;
  completed: boolean;
  notes?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface AuditStatistics {
  totalAudits: number;
  plannedAudits: number;
  inProgressAudits: number;
  completedAudits: number;
  canceledAudits: number;
  delayedAudits: number;
  
  byType: {
    internal: number;
    external: number;
    compliance: number;
    certification: number;
    followUp: number;
  };
  
  byMonth: {
    [month: string]: number;
  };
  
  findingsByStatus: {
    open: number;
    inProgress: number;
    remediated: number;
    accepted: number;
    closed: number;
    deferred: number;
  };
  
  findingsBySeverity: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    informational: number;
  };
}

export interface AuditFilterCriteria {
  status?: string;
  type?: string;
  startDateFrom?: Date;
  startDateTo?: Date;
  auditorName?: string;
  searchTerm?: string;
}

export const getAuditTypeLabel = (type: string): string => {
  switch (type) {
    case 'INTERNAL':
      return 'Internal Audit';
    case 'EXTERNAL':
      return 'External Audit';
    case 'COMPLIANCE':
      return 'Compliance Audit';
    case 'CERTIFICATION':
      return 'Certification Audit';
    case 'FOLLOW_UP':
      return 'Follow-Up Audit';
    default:
      return type;
  }
};

export const getAuditStatusLabel = (status: string): string => {
  switch (status) {
    case 'PLANNED':
      return 'Planned';
    case 'IN_PROGRESS':
      return 'In Progress';
    case 'COMPLETED':
      return 'Completed';
    case 'CANCELED':
      return 'Canceled';
    case 'DELAYED':
      return 'Delayed';
    default:
      return status;
  }
};

export const getAuditStatusColor = (status: string): string => {
  switch (status) {
    case 'PLANNED':
      return 'primary';
    case 'IN_PROGRESS':
      return 'warning';
    case 'COMPLETED':
      return 'success';
    case 'CANCELED':
      return 'danger';
    case 'DELAYED':
      return 'secondary';
    default:
      return 'light';
  }
}; 