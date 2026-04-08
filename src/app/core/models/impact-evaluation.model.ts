/** Maps ImpactEvaluationResponseDTO */
export interface ImpactEvaluation {
  id: string;

  vulnerabilityId: string;
  vulnerabilityTitle: string;

  scenarioId: string;
  scenarioName: string;

  assetId?: string;
  assetName?: string;

  /** 1=Low, 2=Medium, 3=High, 4=Critical */
  exploitationContext: number;

  /** CVSS score captured from the vulnerability at evaluation time */
  cvssScoreUsed?: number;

  /** Asset criticality score captured at evaluation time (raw 1–16 scale) */
  assetCriticalityUsed?: number;

  /**
   * Computed score (0.0–10.0).
   * Formula: 0.4×cvss + 0.4×(assetCriticality/16×10) + 0.2×((exploitationContext-1)/3×10)
   */
  computedScore?: number;

  /** Manual override score (0.0–10.0) — present only when an override is active */
  overrideScore?: number;

  /** Required when overrideScore is set; clear override by PATCHing overrideJustification: "" */
  overrideJustification?: string;

  /** Username/id of who set the override */
  overriddenBy?: string;

  /** ISO datetime of when the override was applied */
  overriddenAt?: string;

  /**
   * Effective score used for risk prioritisation.
   * = overrideScore if set, otherwise computedScore.
   */
  effectiveScore?: number;

  createdBy?: { id: string; firstname: string; lastname: string; email: string };
  createdAt: string;
  updatedAt: string;
}

export interface ImpactEvaluationPage {
  content: ImpactEvaluation[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

/** Maps ImpactEvaluationHistory entity */
export interface ImpactEvaluationHistory {
  id: string;
  evaluationId?: string;
  changedBy?: string;
  changedAt: string;
  changeSummary?: string;
  snapshot?: Record<string, any>;  // jsonb snapshot of the evaluation at time of change
}

/** Request body for POST /api/impact-evaluations */
export interface ImpactEvaluationRequest {
  vulnerabilityId: string;
  scenarioId: string;
  /** 1=Low, 2=Medium, 3=High, 4=Critical */
  exploitationContext: number;
  overrideScore?: number;
  overrideJustification?: string;
}

/** Request body for PATCH /api/impact-evaluations/{id} */
export interface ImpactEvaluationUpdateRequest {
  exploitationContext?: number;
  overrideScore?: number;
  /** Pass "" to clear an existing override */
  overrideJustification?: string;
}
