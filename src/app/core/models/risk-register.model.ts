export interface RiskRegisterEntry {
  scenarioId: string;
  scenarioName: string;
  scenarioDescription?: string;
  scenarioStatus: string;
  assetId: string;
  assetTitle: string;
  assetCriticalityScore: number;
  threatId: string;
  threatName: string;
  threatSeverity: string;
  vulnerabilityId: string;
  vulnerabilityTitle: string;
  vulnerabilityCriticality: string;
  likelihood: number;
  impact: number;
  rawRiskScore: number;
  rawRiskLevel: string;
  residualLikelihood?: number;
  residualImpact?: number;
  residualRiskScore: number;
  residualRiskLevel: string;
  targetRiskScore?: number;
  riskGlobalStatus: string;
  treatmentStrategy?: string;
  treatmentPlanId?: string;
  treatmentPlanTitle?: string;
  treatmentPlanStatus?: string;
  treatmentProgressPct?: number;
  treatmentDueDate?: string;
  treatmentOwner?: string;
  assessmentId?: string;
  assessmentTitle?: string;
  assessmentStatus?: string;
  assessmentEndDate?: string;
  owner?: { id: string; firstname: string; lastname: string; email: string };
  createdAt: string;
  updatedAt: string;
}

export interface RiskRegisterPage {
  content: RiskRegisterEntry[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}