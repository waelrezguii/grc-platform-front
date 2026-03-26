import { Control } from './control.model';
import { Audit } from './audit.model';

export enum ScheduleStatus {
  SCHEDULED = 'SCHEDULED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELED = 'CANCELED',
  RESCHEDULED = 'RESCHEDULED'
}

export interface AuditSchedule {
  id?: number;
  title: string;
  description?: string;
  scheduledDate: string | Date;
  scheduledTime?: string | Date;
  durationMinutes?: number;
  status: ScheduleStatus;
  location?: string;
  notificationSent?: boolean;
  audit?: Audit;
  control?: Control;
  assignedTo?: string;
  notes?: string;
  createdAt?: string | Date;
  lastUpdated?: string | Date;
}

export interface ScheduleFilterCriteria {
  auditId?: number;
  controlId?: number;
  status?: ScheduleStatus;
  dateFrom?: Date;
  dateTo?: Date;
  assignedTo?: string;
  location?: string;
  searchTerm?: string;
}

export const getScheduleStatusLabel = (status: ScheduleStatus): string => {
  switch (status) {
    case ScheduleStatus.SCHEDULED:
      return 'Scheduled';
    case ScheduleStatus.IN_PROGRESS:
      return 'In Progress';
    case ScheduleStatus.COMPLETED:
      return 'Completed';
    case ScheduleStatus.CANCELED:
      return 'Canceled';
    case ScheduleStatus.RESCHEDULED:
      return 'Rescheduled';
    default:
      return status;
  }
};

export const getScheduleStatusColor = (status: ScheduleStatus): string => {
  switch (status) {
    case ScheduleStatus.SCHEDULED:
      return 'primary';
    case ScheduleStatus.IN_PROGRESS:
      return 'warning';
    case ScheduleStatus.COMPLETED:
      return 'success';
    case ScheduleStatus.CANCELED:
      return 'danger';
    case ScheduleStatus.RESCHEDULED:
      return 'info';
    default:
      return 'light';
  }
};

export const formatDuration = (minutes: number): string => {
  if (!minutes) return '';
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (hours > 0) {
    return `${hours}h${remainingMinutes > 0 ? ` ${remainingMinutes}m` : ''}`;
  } else {
    return `${remainingMinutes}m`;
  }
}; 