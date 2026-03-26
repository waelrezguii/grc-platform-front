import { AnnexControl, SoAEntry, SoAStatus, Control } from './shared-interfaces';

/**
 * SoA Entry Status enum
 */
export { SoAStatus } from './shared-interfaces';

/**
 * Represents a Statement of Applicability entry
 */
export type { SoAEntry } from './shared-interfaces';

/**
 * Interface for SoA statistics
 */
export interface SoAStatistics {
  totalControls: number;
  applicableControls: number;
  implementedControls: number;
  implementationRate: number;
  statusCounts: { [status: string]: number };
}

/**
 * Get display text for SoA status
 */
export function getSoAStatusText(status: SoAStatus): string {
  switch (status) {
    case SoAStatus.NOT_STARTED:
      return 'SOA.STATUS.NOT_STARTED';
    case SoAStatus.IN_PROGRESS:
      return 'SOA.STATUS.IN_PROGRESS';
    case SoAStatus.IMPLEMENTED:
      return 'SOA.STATUS.IMPLEMENTED';
    case SoAStatus.EXCLUDED:
      return 'SOA.STATUS.EXCLUDED';
    case SoAStatus.UNDER_REVIEW:
      return 'SOA.STATUS.UNDER_REVIEW';
    default:
      return 'SOA.STATUS.NOT_STARTED';
  }
}

/**
 * Get color for SoA status
 */
export function getSoAStatusColor(status: SoAStatus): string {
  switch (status) {
    case SoAStatus.NOT_STARTED:
      return '#9e9e9e'; // Gray
    case SoAStatus.IN_PROGRESS:
      return '#2196f3'; // Blue
    case SoAStatus.IMPLEMENTED:
      return '#4caf50'; // Green
    case SoAStatus.EXCLUDED:
      return '#ff9800'; // Orange
    case SoAStatus.UNDER_REVIEW:
      return '#9c27b0'; // Purple
    default:
      return '#9e9e9e'; // Gray
  }
}

/**
 * Get icon for SoA status
 */
export function getSoAStatusIcon(status: SoAStatus): string {
  switch (status) {
    case SoAStatus.NOT_STARTED:
      return 'schedule';
    case SoAStatus.IN_PROGRESS:
      return 'trending_up';
    case SoAStatus.IMPLEMENTED:
      return 'check_circle';
    case SoAStatus.EXCLUDED:
      return 'not_interested';
    case SoAStatus.UNDER_REVIEW:
      return 'rate_review';
    default:
      return 'help';
  }
}

/**
 * Get implementation status label
 */
export function getImplementationStatusLabel(entry: SoAEntry): string {
  if (!entry.applicable) {
    return 'SOA.IMPLEMENTATION.NOT_APPLICABLE';
  }
  
  if (entry.implemented) {
    return 'SOA.IMPLEMENTATION.IMPLEMENTED';
  }
  
  return 'SOA.IMPLEMENTATION.NOT_IMPLEMENTED';
}

/**
 * Get implementation status color
 */
export function getImplementationStatusColor(entry: SoAEntry): string {
  if (!entry.applicable) {
    return '#9e9e9e'; // Gray
  }
  
  if (entry.implemented) {
    return '#4caf50'; // Green
  }
  
  return '#f44336'; // Red
} 