export interface KriCategory {
  id: string;
  name: string;
  description?: string;
}

export interface Kri {
  id: string;
  name: string;
  description?: string;
  category?: KriCategory;
  linkedEntityType?: string;
  linkedEntityId?: string;
  unit?: string;
  currentValue?: number;
  warningThreshold: number;
  breachThreshold: number;
  thresholdDirection: string;
  status?: string;
  lastEvaluatedAt?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: any;
}

export interface KriPage {
  content: Kri[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface KriSummary {
  NORMAL: number;
  WARNING: number;
  BREACH: number;
}