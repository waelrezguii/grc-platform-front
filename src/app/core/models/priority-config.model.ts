/** Maps ScenarioPriorityConfigResponseDTO */
export interface ScenarioPriorityConfig {
  id: string;
  name: string;
  description?: string;
  likelihoodWeight: number;        // 0.0 – 1.0
  impactWeight: number;            // 0.0 – 1.0
  regulatoryExposureWeight: number; // 0.0 – 1.0
  cvssWeight: number;              // 0.0 – 1.0
  alertThreshold: number;          // 0.0 – 100.0
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Maps ScenarioPriorityConfigHistory entity */
export interface PriorityConfigHistory {
  id: string;
  configId?: string;
  changedBy?: string;
  changedAt: string;
  changeSummary?: string;
  snapshot?: Record<string, any>;  // jsonb — mirrors the config fields at time of change
}

export interface ScenarioPriorityConfigPage {
  content: ScenarioPriorityConfig[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

/** Request body for POST/PATCH /api/priority-config */
export interface ScenarioPriorityConfigRequest {
  name: string;
  description?: string;
  likelihoodWeight: number;
  impactWeight: number;
  regulatoryExposureWeight: number;
  cvssWeight: number;
  alertThreshold?: number;         // defaults to 75.0 on backend
}
