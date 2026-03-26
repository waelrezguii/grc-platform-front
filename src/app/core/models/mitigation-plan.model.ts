import { User } from './user.model';

export enum MitigationStatus {
  PLANNED = 'PLANNED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  DELAYED = 'DELAYED',
  CANCELLED = 'CANCELLED'
}

export interface MitigationPlan {
  id?: number;
  name: string;
  description: string;
  status: MitigationStatus;
  riskId: number;
  responsible?: User;
  responsibleId?: number;
  dueDate?: Date;
  completionPercentage?: number;
  comments?: string;
  createdAt?: Date;
  lastUpdated?: Date;
}

export function getMitigationStatusLabel(status: MitigationStatus): string {
  switch (status) {
    case MitigationStatus.PLANNED:
      return 'MITIGATION.STATUS.PLANNED';
    case MitigationStatus.IN_PROGRESS:
      return 'MITIGATION.STATUS.IN_PROGRESS';
    case MitigationStatus.COMPLETED:
      return 'MITIGATION.STATUS.COMPLETED';
    case MitigationStatus.DELAYED:
      return 'MITIGATION.STATUS.DELAYED';
    case MitigationStatus.CANCELLED:
      return 'MITIGATION.STATUS.CANCELLED';
    default:
      return status;
  }
}

export function getMitigationStatusColor(status: MitigationStatus): string {
  switch (status) {
    case MitigationStatus.PLANNED:
      return '#3f51b5'; // Blue
    case MitigationStatus.IN_PROGRESS:
      return '#ff9800'; // Orange
    case MitigationStatus.COMPLETED:
      return '#4caf50'; // Green
    case MitigationStatus.DELAYED:
      return '#f44336'; // Red
    case MitigationStatus.CANCELLED:
      return '#9e9e9e'; // Gray
    default:
      return '#9e9e9e'; // Default Gray
  }
} 