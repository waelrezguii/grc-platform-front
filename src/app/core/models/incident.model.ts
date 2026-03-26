import { Control } from './control.model';
import { Risk } from './risk.model';

export enum IncidentStatus {
  REPORTED = 'REPORTED',
  INVESTIGATING = 'INVESTIGATING',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
  REOPENED = 'REOPENED'
}

export enum IncidentSeverity {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
  NEGLIGIBLE = 'NEGLIGIBLE'
}

export interface Incident {
  id?: number;
  title: string;
  description?: string;
  incidentDate: string | Date; // ISO string from backend, Date in frontend
  status: IncidentStatus;
  severity: IncidentSeverity;
  cause?: string;
  resolution?: string;
  reportedBy?: string;
  linkedRisks?: Risk[];
  linkedControls?: Control[];
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface IncidentStatistics {
  totalIncidents: number;
  openIncidents: number;
  resolvedIncidents: number;
  bySeverity: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    negligible: number;
  };
  byMonth: {
    [month: string]: number;
  };
} 