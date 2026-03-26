import { User } from './user.model';

export enum TreatmentStrategy {
  MITIGATE = 'MITIGATE',
  TRANSFER = 'TRANSFER',
  AVOID = 'AVOID',
  ACCEPT = 'ACCEPT'
}

export enum TreatmentStatus {
  PLANNED = 'PLANNED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  DELAYED = 'DELAYED',
  CANCELLED = 'CANCELLED'
}

export interface RiskTreatment {
  id?: number;
  riskId: number;
  riskName?: string;
  name: string;
  description?: string;
  strategy: TreatmentStrategy;
  status: TreatmentStatus;
  responsible?: User;
  responsibleId?: number;
  responsibleName?: string;
  dueDate?: Date;
  completionPercentage?: number;
  effectiveness?: string;
  implementationDetails?: string;
  costBenefitAnalysis?: string;
  comments?: string;
  createdAt?: Date;
  lastUpdated?: Date;
}

export function getTreatmentStrategyLabel(strategy: TreatmentStrategy): string {
  switch (strategy) {
    case TreatmentStrategy.MITIGATE:
      return 'TREATMENT.STRATEGY.MITIGATE';
    case TreatmentStrategy.TRANSFER:
      return 'TREATMENT.STRATEGY.TRANSFER';
    case TreatmentStrategy.AVOID:
      return 'TREATMENT.STRATEGY.AVOID';
    case TreatmentStrategy.ACCEPT:
      return 'TREATMENT.STRATEGY.ACCEPT';
    default:
      return strategy;
  }
}

export function getTreatmentStatusLabel(status: TreatmentStatus): string {
  switch (status) {
    case TreatmentStatus.PLANNED:
      return 'TREATMENT.STATUS.PLANNED';
    case TreatmentStatus.IN_PROGRESS:
      return 'TREATMENT.STATUS.IN_PROGRESS';
    case TreatmentStatus.COMPLETED:
      return 'TREATMENT.STATUS.COMPLETED';
    case TreatmentStatus.DELAYED:
      return 'TREATMENT.STATUS.DELAYED';
    case TreatmentStatus.CANCELLED:
      return 'TREATMENT.STATUS.CANCELLED';
    default:
      return status;
  }
}

export function getTreatmentStatusColor(status: TreatmentStatus): string {
  switch (status) {
    case TreatmentStatus.PLANNED:
      return '#3f51b5'; // Blue
    case TreatmentStatus.IN_PROGRESS:
      return '#ff9800'; // Orange
    case TreatmentStatus.COMPLETED:
      return '#4caf50'; // Green
    case TreatmentStatus.DELAYED:
      return '#f44336'; // Red
    case TreatmentStatus.CANCELLED:
      return '#9e9e9e'; // Gray
    default:
      return '#9e9e9e'; // Default Gray
  }
}

export function getTreatmentStrategyColor(strategy: TreatmentStrategy): string {
  switch (strategy) {
    case TreatmentStrategy.MITIGATE:
      return '#3f51b5'; // Blue
    case TreatmentStrategy.TRANSFER:
      return '#9c27b0'; // Purple
    case TreatmentStrategy.AVOID:
      return '#f44336'; // Red
    case TreatmentStrategy.ACCEPT:
      return '#4caf50'; // Green
    default:
      return '#9e9e9e'; // Default Gray
  }
} 