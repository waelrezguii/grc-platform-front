export interface TreatmentPlan {
  id: string;
  title: string;
  description?: string;
  scenarioId: string;
  assessmentId?: string;
  treatmentStrategy: string;
  dueDate?: string;
  estimatedBudget?: number;
  progressPct?: number;
  treatmentEffectiveness?: number;
  targetRiskScore?: number;
  status?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TreatmentPlanPage {
  content: TreatmentPlan[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface TreatmentAction {
  id: string;
  title: string;
  description?: string;
  priority?: string;
  assigneeId?: string;
  dueDate?: string;
  notes?: string;
  status?: string;
}