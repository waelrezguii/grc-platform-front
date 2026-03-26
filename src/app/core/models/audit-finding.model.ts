import { Control } from './control.model';
import { Audit } from './audit.model';

export enum FindingSeverity {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
  INFO = 'INFO'
}

export enum FindingStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  REMEDIATED = 'REMEDIATED',
  ACCEPTED = 'ACCEPTED',
  DEFERRED = 'DEFERRED',
  CLOSED = 'CLOSED'
}

export interface AuditFinding {
  id?: number;
  title: string;
  description?: string;
  severity: FindingSeverity;
  status: FindingStatus;
  findingDate?: Date | string;
  dueDate?: Date | string;
  remediationDate?: Date | string;
  remediationPlan?: string;
  responsibleParty?: string;
  audit?: Partial<Audit>;
  control?: Partial<Control>;
  createdAt?: Date | string;
  lastUpdated?: Date | string;
}

export interface FindingFilterCriteria {
  auditId?: number;
  controlId?: number;
  status?: string;
  severity?: string;
  dueDateFrom?: Date;
  dueDateTo?: Date;
  responsibleParty?: string;
  searchTerm?: string;
}

export function getFindingSeverityLabel(severity: FindingSeverity): string {
  switch (severity) {
    case FindingSeverity.CRITICAL:
      return 'Critical';
    case FindingSeverity.HIGH:
      return 'High';
    case FindingSeverity.MEDIUM:
      return 'Medium';
    case FindingSeverity.LOW:
      return 'Low';
    case FindingSeverity.INFO:
      return 'Info';
    default:
      return 'Unknown';
  }
}

export function getFindingStatusLabel(status: FindingStatus): string {
  switch (status) {
    case FindingStatus.OPEN:
      return 'Open';
    case FindingStatus.IN_PROGRESS:
      return 'In Progress';
    case FindingStatus.REMEDIATED:
      return 'Remediated';
    case FindingStatus.ACCEPTED:
      return 'Accepted';
    case FindingStatus.DEFERRED:
      return 'Deferred';
    case FindingStatus.CLOSED:
      return 'Closed';
    default:
      return 'Unknown';
  }
}

export function getFindingSeverityColor(severity: FindingSeverity): string {
  switch (severity) {
    case FindingSeverity.CRITICAL:
      return 'danger';
    case FindingSeverity.HIGH:
      return 'warning';
    case FindingSeverity.MEDIUM:
      return 'primary';
    case FindingSeverity.LOW:
      return 'success';
    case FindingSeverity.INFO:
      return 'info';
    default:
      return 'secondary';
  }
}

export function getFindingStatusColor(status: FindingStatus): string {
  switch (status) {
    case FindingStatus.OPEN:
      return 'danger';
    case FindingStatus.IN_PROGRESS:
      return 'warning';
    case FindingStatus.REMEDIATED:
      return 'success';
    case FindingStatus.ACCEPTED:
      return 'info';
    case FindingStatus.DEFERRED:
      return 'secondary';
    case FindingStatus.CLOSED:
      return 'dark';
    default:
      return 'secondary';
  }
} 