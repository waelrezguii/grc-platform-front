export interface ComplianceFramework {
  id: string;
  name: string;
  description?: string;
  frameworkType?: string;
  version?: string;
  issuer?: string;
  effectiveDate?: string;
  status?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ComplianceFrameworkPage {
  content: ComplianceFramework[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface ComplianceRequirement {
  id: string;
  frameworkId: string;
  code: string;
  title: string;
  description?: string;
  category?: string;
  mandatory: boolean;
}

export interface ComplianceEvaluation {
  id: string;
  frameworkId: string;
  framework?: ComplianceFramework;
  title: string;
  description?: string;
  scope?: string;
  evaluatorId?: string;
  evaluator?: any;
  startDate?: string;
  endDate?: string;
  status?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ComplianceEvaluationPage {
  content: ComplianceEvaluation[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface ComplianceEvaluationItem {
  id: string;
  requirementId: string;
  requirement?: ComplianceRequirement;
  complianceLevel: string;
  comment?: string;
  evidence?: string;
}

export interface ComplianceActionPlan {
  id: string;
  evaluationId: string;
  requirementId?: string;
  title: string;
  description?: string;
  priority: string;
  assigneeId?: string;
  assignee?: any;
  dueDate?: string;
  status?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ComplianceActionPlanPage {
  content: ComplianceActionPlan[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}