import { SeverityLevel, FrequencyLevel, RiskStatus } from './risk.model';

export interface RiskEvaluation {
    id?: number;
    riskId: number;
    riskName: string;
    severity: SeverityLevel;
    frequency: FrequencyLevel;
    riskLevel: number;
    status: RiskStatus;
    evaluationComments?: string;
    evaluatedBy?: string;
    evaluationDate?: Date;
    assetNames?: string;
    department?: string;
}

export interface RiskEvaluationHistory {
    id: number;
    previousSeverity: SeverityLevel;
    previousFrequency: FrequencyLevel;
    previousStatus: RiskStatus;
    newSeverity: SeverityLevel;
    newFrequency: FrequencyLevel;
    newStatus: RiskStatus;
    evaluationComments?: string;
    evaluatedBy?: string;
    evaluationDate: Date;
} 