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
}

export interface RiskScenarioPage {
  content: RiskScenario[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}