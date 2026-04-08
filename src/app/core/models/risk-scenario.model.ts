export type PriorityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type IncidentSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface RiskScenario {
  id: string;
  name: string;
  description?: string;
  assetId: string;
  threatId: string;
  vulnerabilityId: string;
  likelihood: number;
  impact: number;
  rawRiskScore: number;
  residualLikelihood: number;
  residualImpact: number;
  residualRiskScore: number;
  status: string;
  treatmentPlan?: string;
  createdAt: string;
  updatedAt: string;
  validatedAt?: string;
  validatedBy?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  createdBy?: string;
  impactJustification?: string;
  lessonsLearned?: string;
  regulatoryExposure?: number;
  priorityScore?: number;
  priorityLevel?: PriorityLevel;
  lastReviewedAt?: string;
  nextReviewDue?: string;
  reviewNotes?: string;
  archived?: boolean;
}

export interface ScenarioIncident {
  id: string;
  title: string;
  description?: string;
  severity: IncidentSeverity;
  occurredAt: string;
  resolvedAt?: string;
  actualImpact?: string;
  createdAt: string;
}

export interface RiskScenarioPage {
  content: RiskScenario[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}