/**
 * Shared interfaces to resolve circular dependencies between models
 */

// From annex-control.model.ts
export interface AnnexControl {
  id?: number;
  annexId: string;  // e.g., "A.5.1.1"
  title: string;
  description: string;
  controlCategory: string;
  controlSubcategory: string;
  isoVersion: string; // e.g., "ISO/IEC 27001:2013", "ISO/IEC 27001:2022"
  soaEntries?: SoAEntry[];
  createdAt?: Date;
  lastUpdated?: Date;
}

// From soa-entry.model.ts
export interface SoAEntry {
  id?: number;
  annexControl?: AnnexControl;
  annexControlId?: number;
  control?: any; // Using any to avoid circular import
  controlId?: number;
  applicable: boolean;
  implemented: boolean;
  justification?: string;
  implementationDetails?: string;
  status: any; // Using any to avoid circular import
  targetDate?: Date;
  owner?: string;
  createdAt?: Date;
  lastUpdated?: Date;
  lastReviewed?: Date;
}

// From soa-entry.model.ts
export enum SoAStatus {
  NOT_STARTED = 'NOT_STARTED',
  IN_PROGRESS = 'IN_PROGRESS',
  IMPLEMENTED = 'IMPLEMENTED',
  EXCLUDED = 'EXCLUDED',
  UNDER_REVIEW = 'UNDER_REVIEW'
}

// From control.model.ts
export interface Control {
  id?: number;
  name: string;
  description?: string;
  effectivenessLevel?: any; // Using any to avoid circular import
  hasDocumentation?: boolean;
  controlTiming?: any; // Using any to avoid circular import
  isTraceable?: boolean;
  compliesWithFourEyes?: boolean;
  controlType?: any; // Using any to avoid circular import
  performanceLevel?: any; // Using any to avoid circular import
  createdAt?: string | Date;
  lastUpdated?: string | Date;
  calculatedValue?: number;
  complianceRequirementIds?: number[];
  frameworkId?: number;
  lastTested?: string | Date;
  nextTestDate?: string | Date;
  riskIds?: number[];
}