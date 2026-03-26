export interface RiskSummary {
  totalRisks: number;
  openRisks: number;
  beingTreatedRisks: number;
  treatedRisks: number;
  acceptedRisks: number;
  averageRawRiskScore: number;
  averageResidualRiskScore: number;
  riskReductionRate: number;
  byRawRiskLevel: Record<string, number>;
  byResidualRiskLevel: Record<string, number>;
  byScenarioStatus: Record<string, number>;
  byTreatmentStrategy: Record<string, number>;
  topRiskyAssets: any[];
}

export interface HeatmapCell {
  impact: number;
  likelihood: number;
  riskScore: number;
  riskLevel: string;
  count: number;
  scenarioIds: string[];
}

export interface Heatmap {
  cells: HeatmapCell[];
}