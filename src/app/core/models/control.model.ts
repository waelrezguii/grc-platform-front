import { Risk } from './risk.model';
import { Control } from './shared-interfaces';

export enum EffectivenessLevel {
  EFFECTIVE = 'EFFECTIVE',
  INSUFFICIENT = 'INSUFFICIENT',
  NON_EXISTENT = 'NON_EXISTENT'
}

export enum ControlTiming {
  PREVENTIVE = 'PREVENTIVE',
  DETECTIVE = 'DETECTIVE',
  CORRECTIVE = 'CORRECTIVE'
}

export enum ControlType {
  MANUAL = 'MANUAL',
  SEMI_AUTOMATIC = 'SEMI_AUTOMATIC',
  AUTOMATIC = 'AUTOMATIC'
}

export enum PerformanceLevel {
  PERFORMING = 'PERFORMING',
  PARTIALLY_PERFORMING = 'PARTIALLY_PERFORMING',
  NON_PERFORMING = 'NON_PERFORMING'
}

/**
 * Control interface
 */
export type { Control } from './shared-interfaces';

export interface ControlTestResult {
  testedBy: string;
  testResult: string;
  nextTestDate?: string;
}

export interface ControlStatistics {
  effective: number;
  insufficient: number;
  nonExistent: number;
  total: number;
}

export interface ControlTypeStatistics {
  manual: number;
  semiAutomatic: number;
  automatic: number;
  total: number;
} 