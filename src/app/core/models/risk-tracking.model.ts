import { RiskStatus, SeverityLevel, FrequencyLevel } from './risk.model';

export interface RiskHistoryEntry {
  id?: number;
  riskId: number;
  timestamp: Date;
  status: RiskStatus;
  severity: SeverityLevel;
  frequency: FrequencyLevel;
  riskLevel: number;
  comment?: string;
  changedBy?: string;
  changedById?: number;
}

export interface RiskTrend {
  riskId: number;
  riskName: string;
  timePoints: Date[];
  statusHistory: RiskStatus[];
  riskLevelHistory: number[];
  severityHistory: SeverityLevel[];
  frequencyHistory: FrequencyLevel[];
}

export interface RiskStatusDistribution {
  status: string;
  count: number;
}

export interface RiskLevelDistribution {
  level: number;
  count: number;
}

export interface RiskMetric {
  name: string;
  value: number;
  previousValue: number | null;
  trend: 'up' | 'down' | 'stable' | null;
  icon?: string;
  color?: string;
}

export interface RiskDashboardData {
  metrics: RiskMetric[];
  statusDistribution: RiskStatusDistribution[];
  levelDistribution: RiskLevelDistribution[];
  topRisks: {
    id: number;
    name: string;
    riskLevel: number;
    status: RiskStatus;
  }[];
  recentChanges: RiskHistoryEntry[];
}