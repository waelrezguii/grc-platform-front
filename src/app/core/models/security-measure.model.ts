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

export interface SecurityMeasure {
  id?: number;
  name: string;
  description?: string;
  riskId?: number;
  effectivenessLevel?: EffectivenessLevel;
  
  // The six attributes for effectiveness evaluation
  hasDocumentation: boolean;
  controlTiming: ControlTiming;
  isTraceable: boolean;
  compliesWithFourEyes: boolean;
  controlType: ControlType;
  performanceLevel: PerformanceLevel;
  
  // Metadata
  createdAt?: Date;
  lastUpdated?: Date;
}

export interface SecurityMeasureStatistics {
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

// Helper function to get display text for effectiveness level
export function getEffectivenessText(level: EffectivenessLevel): string {
  switch (level) {
    case EffectivenessLevel.EFFECTIVE:
      return 'SECURITY_MEASURES.EFFECTIVENESS.EFFECTIVE';
    case EffectivenessLevel.INSUFFICIENT:
      return 'SECURITY_MEASURES.EFFECTIVENESS.INSUFFICIENT';
    case EffectivenessLevel.NON_EXISTENT:
      return 'SECURITY_MEASURES.EFFECTIVENESS.NON_EXISTENT';
    default:
      return 'SECURITY_MEASURES.EFFECTIVENESS.INSUFFICIENT';
  }
}

// Helper function to get display text for control timing
export function getControlTimingText(timing: ControlTiming): string {
  switch (timing) {
    case ControlTiming.PREVENTIVE:
      return 'SECURITY_MEASURES.CONTROL_TIMING.PREVENTIVE';
    case ControlTiming.DETECTIVE:
      return 'SECURITY_MEASURES.CONTROL_TIMING.DETECTIVE';
    case ControlTiming.CORRECTIVE:
      return 'SECURITY_MEASURES.CONTROL_TIMING.CORRECTIVE';
    default:
      return 'SECURITY_MEASURES.CONTROL_TIMING.PREVENTIVE';
  }
}

// Helper function to get display text for control type
export function getControlTypeText(type: ControlType): string {
  switch (type) {
    case ControlType.MANUAL:
      return 'SECURITY_MEASURES.CONTROL_TYPE.MANUAL';
    case ControlType.SEMI_AUTOMATIC:
      return 'SECURITY_MEASURES.CONTROL_TYPE.SEMI_AUTOMATIC';
    case ControlType.AUTOMATIC:
      return 'SECURITY_MEASURES.CONTROL_TYPE.AUTOMATIC';
    default:
      return 'SECURITY_MEASURES.CONTROL_TYPE.MANUAL';
  }
}

// Helper function to get display text for performance level
export function getPerformanceLevelText(level: PerformanceLevel): string {
  switch (level) {
    case PerformanceLevel.PERFORMING:
      return 'SECURITY_MEASURES.PERFORMANCE.PERFORMING';
    case PerformanceLevel.PARTIALLY_PERFORMING:
      return 'SECURITY_MEASURES.PERFORMANCE.PARTIALLY_PERFORMING';
    case PerformanceLevel.NON_PERFORMING:
      return 'SECURITY_MEASURES.PERFORMANCE.NON_PERFORMING';
    default:
      return 'SECURITY_MEASURES.PERFORMANCE.PARTIALLY_PERFORMING';
  }
}

// Helper function to get color for effectiveness level
export function getEffectivenessColor(level: EffectivenessLevel): string {
  switch (level) {
    case EffectivenessLevel.EFFECTIVE:
      return '#4caf50'; // Green
    case EffectivenessLevel.INSUFFICIENT:
      return '#ff9800'; // Orange
    case EffectivenessLevel.NON_EXISTENT:
      return '#f44336'; // Red
    default:
      return '#ff9800'; // Orange
  }
}

// Calculate effectiveness level based on the backend logic
export function calculateEffectivenessLevel(
  isTraceable: boolean,
  hasDocumentation: boolean,
  performanceLevel: PerformanceLevel
): EffectivenessLevel {
  // H1: A non-traceable control point is considered non-existent
  if (!isTraceable) {
    return EffectivenessLevel.NON_EXISTENT;
  }
  
  // H3: A non-performing control point is considered non-existent
  if (performanceLevel === PerformanceLevel.NON_PERFORMING) {
    return EffectivenessLevel.NON_EXISTENT;
  }
  
  // H2: A non-formalized control point is considered insufficient
  if (!hasDocumentation) {
    return EffectivenessLevel.INSUFFICIENT;
  }
  
  // If all critical checks pass, and performance is fully PERFORMING, then it's EFFECTIVE
  if (performanceLevel === PerformanceLevel.PERFORMING) {
    return EffectivenessLevel.EFFECTIVE;
  } 
  
  // Otherwise, it's INSUFFICIENT
  return EffectivenessLevel.INSUFFICIENT;
} 