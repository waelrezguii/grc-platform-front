import { Risk, RiskCategory, AssetType } from './risk.model';

export interface RiskCorrelation {
  id?: number;
  sourceRiskId: number;
  targetRiskId: number;
  correlationType: CorrelationType;
  strength: number; // 0-1 representing correlation strength
  description?: string;
  impact?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export enum CorrelationType {
  CAUSAL = 'CAUSAL',           // Source risk causes target risk
  AMPLIFYING = 'AMPLIFYING',   // Source risk increases impact/likelihood of target risk
  MITIGATING = 'MITIGATING',   // Source risk decreases impact/likelihood of target risk
  RELATED = 'RELATED'          // Risks are related but without clear causality
}

export interface RiskNode {
  id: number;
  name: string;
  riskLevel: number;
  category: RiskCategory;
  status: string;
}

export interface RiskLink {
  id?: number;
  source: number;
  target: number;
  type: CorrelationType;
  strength: number;
}

export interface RiskCorrelationNetwork {
  nodes: RiskNode[];
  links: RiskLink[];
}

export interface ConnectedRisk {
  riskId: number;
  riskName: string;
  connectionCount: number;
}

export interface CorrelationDetail {
  sourceRiskId: number;
  sourceRiskName: string;
  targetRiskId: number;
  targetRiskName: string;
  correlationType: CorrelationType;
  strength: number;
}

export interface RiskCluster {
  id: number;
  name: string;
  risks: {
    id: number;
    name: string;
    riskLevel: number;
  }[];
  commonFactors: string[];
  totalRiskLevel: number;
}

export interface RiskCorrelationMetrics {
  mostConnectedRisks: ConnectedRisk[];
  strongestCorrelations: CorrelationDetail[];
  riskClusters: RiskCluster[];
} 