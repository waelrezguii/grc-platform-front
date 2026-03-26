import { Asset } from './asset.model';
import { RiskEvaluation } from './risk-evaluation.model';
import { RiskTreatment } from './risk-treatment.model';

export enum SeverityLevel {
  MINOR = 'MINOR',
  NOTABLE = 'NOTABLE',
  HIGH = 'HIGH',
  VERY_HIGH = 'VERY_HIGH',
  CRITICAL = 'CRITICAL'
}

export enum FrequencyLevel {
  RARE = 'RARE',
  UNLIKELY = 'UNLIKELY',
  POSSIBLE = 'POSSIBLE',
  LIKELY = 'LIKELY',
  ALMOST_CERTAIN = 'ALMOST_CERTAIN'
}

export enum RiskStatus {
  OPEN = 'OPEN',
  IN_TREATMENT = 'IN_TREATMENT',
  MITIGATED = 'MITIGATED',
  ACCEPTED = 'ACCEPTED',
  CLOSED = 'CLOSED'
}

export enum RiskCategory {
  STRATEGIC = 'STRATEGIC',
  OPERATIONAL = 'OPERATIONAL',
  FINANCIAL = 'FINANCIAL',
  COMPLIANCE = 'COMPLIANCE',
  REPUTATION = 'REPUTATION',
  TECHNOLOGICAL = 'TECHNOLOGICAL',
  OTHER = 'OTHER'
}

export enum AssetType {
  EQUIPEMENTS = 'EQUIPEMENTS',
  LOCAUX = 'LOCAUX',
  DOCUMENTS_PHYSIQUES = 'DOCUMENTS_PHYSIQUES',
  RESSOURCES_HUMAINES = 'RESSOURCES_HUMAINES',
  FOURNISSEURS = 'FOURNISSEURS',
  APPLICATION = 'APPLICATION'
}

export interface Risk {
  id?: number;
  name: string;
  description?: string;
  severity: SeverityLevel;
  frequency: FrequencyLevel;
  riskLevel?: number;
  status: RiskStatus;
  category: RiskCategory;
  ownerId: number;
  ownerName?: string;
  riskOwner?: string;
  residualRisk?: string;
  realRisk?: string;
  existingMeasures?: string;
  controls?: string[] | any[];
  controlsList?: any[];
  reviewDate?: Date;
  mitigationPlan?: string;
  acceptanceJustification?: string;
  department?: string;
  assets?: Asset[];
  vulnerabilityIds?: number[];  // IDs of associated vulnerabilities
  vulnerabilities?: { id: number, name: string }[];  // Associated vulnerabilities
  mitigationPlans?: MitigationPlan[];
  createdAt?: Date;
  lastUpdated?: Date;
  riskScenarios?: any[];
  evaluations?: RiskEvaluation[];
  treatments?: RiskTreatment[];
  
  // Excel structure fields
  ref?: string;
  assetType?: AssetType;
  categorieActif?: string;
  vulnerabilite?: string;
  menaces?: string;
  scenarioRisque?: string;
  actifPrimaire?: string;
  actifSupport?: string;
  valeurSeverite?: number;
  frequenceRisque?: number;
  probabiliteRisque?: number;
  risqueInherent?: number;
  controleExistant?: string;
  formalismeControle?: string;
  typeControle?: string;
  timingControle?: string;
  tracabiliteControle?: string;
  conformitePrincipe4Yeux?: string;
  performance?: string;
  risqueResiduel?: number;
  actionTraitement?: string;
  risqueApresTraitement?: number;
}

export interface MitigationPlan {
  id?: number;
  riskId: number;
  description: string;
  status: string;
  responsible: string;
  dueDate?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface RiskStatistics {
  totalRisks: number;
  openRisks: number;
  closedRisks: number;
  highRisks: number;
  mediumRisks: number;
  lowRisks: number;
  risksByCategory: CategoryCount[];
}

export interface CategoryCount {
  category: string;
  count: number;
}

/**
 * Calculate the risk level based on severity and frequency
 * @param severity The severity level of the risk
 * @param frequency The frequency level of the risk
 * @returns A number representing the risk level (1-5)
 */
export function calculateRiskLevel(severity: SeverityLevel, frequency: FrequencyLevel): number {
  const severityValues = {
    [SeverityLevel.MINOR]: 1,
    [SeverityLevel.NOTABLE]: 2,
    [SeverityLevel.HIGH]: 3,
    [SeverityLevel.VERY_HIGH]: 4,
    [SeverityLevel.CRITICAL]: 5
  };
  
  const frequencyValues = {
    [FrequencyLevel.RARE]: 1,
    [FrequencyLevel.UNLIKELY]: 2,
    [FrequencyLevel.POSSIBLE]: 3,
    [FrequencyLevel.LIKELY]: 4,
    [FrequencyLevel.ALMOST_CERTAIN]: 5
  };
  
  return severityValues[severity] * frequencyValues[frequency];
}

/**
 * Get the index corresponding to a severity level (0-4)
 */
export function getSeverityIndex(severity: SeverityLevel): number {
  switch (severity) {
    case SeverityLevel.MINOR:
      return 0;
    case SeverityLevel.NOTABLE:
      return 1;
    case SeverityLevel.HIGH:
      return 2;
    case SeverityLevel.VERY_HIGH:
      return 3;
    case SeverityLevel.CRITICAL:
      return 4;
    default:
      return 0;
  }
}

/**
 * Get the index corresponding to a frequency level (0-4)
 */
export function getFrequencyIndex(frequency: FrequencyLevel): number {
  switch (frequency) {
    case FrequencyLevel.RARE:
      return 0;
    case FrequencyLevel.UNLIKELY:
      return 1;
    case FrequencyLevel.POSSIBLE:
      return 2;
    case FrequencyLevel.LIKELY:
      return 3;
    case FrequencyLevel.ALMOST_CERTAIN:
      return 4;
    default:
      return 0;
  }
}

export function getRiskLevelColor(level: number): string {
  if (level >= 15) return '#d32f2f'; // Critical - Red
  if (level >= 10) return '#f57c00'; // High - Orange
  if (level >= 5) return '#fbc02d';  // Medium - Yellow
  if (level >= 3) return '#7cb342';  // Low - Light Green
  return '#388e3c';                  // Very Low - Green
}

export function getRiskLevelLabel(riskLevel: number): string {
  switch(riskLevel) {
    case 1: return 'RISKS.LEVEL.LOW';
    case 2: return 'RISKS.LEVEL.MEDIUM';
    case 3: return 'RISKS.LEVEL.HIGH';
    case 4: return 'RISKS.LEVEL.VERY_HIGH';
    case 5: return 'RISKS.LEVEL.CRITICAL';
    default: return 'RISKS.LEVEL.UNKNOWN';
  }
}

export function getSeverityLabel(severity: SeverityLevel): string {
  switch(severity) {
    case SeverityLevel.MINOR: return 'RISKS.SEVERITY.MINOR';
    case SeverityLevel.NOTABLE: return 'RISKS.SEVERITY.NOTABLE';
    case SeverityLevel.HIGH: return 'RISKS.SEVERITY.HIGH';
    case SeverityLevel.VERY_HIGH: return 'RISKS.SEVERITY.VERY_HIGH';
    case SeverityLevel.CRITICAL: return 'RISKS.SEVERITY.CRITICAL';
    default: return severity;
  }
}

export function getFrequencyLabel(frequency: FrequencyLevel): string {
  switch(frequency) {
    case FrequencyLevel.RARE: return 'RISKS.FREQUENCY.RARE';
    case FrequencyLevel.UNLIKELY: return 'RISKS.FREQUENCY.UNLIKELY';
    case FrequencyLevel.POSSIBLE: return 'RISKS.FREQUENCY.POSSIBLE';
    case FrequencyLevel.LIKELY: return 'RISKS.FREQUENCY.LIKELY';
    case FrequencyLevel.ALMOST_CERTAIN: return 'RISKS.FREQUENCY.ALMOST_CERTAIN';
    default: return frequency;
  }
}

export function getStatusLabel(status: RiskStatus): string {
  switch(status) {
    case RiskStatus.OPEN: return 'RISKS.STATUS.OPEN';
    case RiskStatus.IN_TREATMENT: return 'RISKS.STATUS.IN_TREATMENT';
    case RiskStatus.MITIGATED: return 'RISKS.STATUS.MITIGATED';
    case RiskStatus.ACCEPTED: return 'RISKS.STATUS.ACCEPTED';
    case RiskStatus.CLOSED: return 'RISKS.STATUS.CLOSED';
    default: return status;
  }
}

export function getStatusColor(status: RiskStatus): string {
  switch(status) {
    case RiskStatus.OPEN: return '#f44336'; // Red
    case RiskStatus.IN_TREATMENT: return '#ff9800'; // Orange
    case RiskStatus.MITIGATED: return '#8bc34a'; // Light Green
    case RiskStatus.ACCEPTED: return '#2196f3'; // Blue
    case RiskStatus.CLOSED: return '#9e9e9e'; // Grey
    default: return '#9e9e9e'; // Grey
  }
} 