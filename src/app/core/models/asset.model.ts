export interface AssetCategory {
  id: string;
  name: string;
  description?: string;
}

export interface AssetType {
  id: string;
  name: string;
  description?: string;
}

export interface AssetOwner {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
}

export type LifecycleStatus = 'ACQUISITION' | 'ACTIVE' | 'MAINTENANCE' | 'RETIRED' | 'DECOMMISSIONED';
export type IncidentSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface Asset {
  id: string;
  ref?: string;
  name: string;
  description?: string;
  category: AssetCategory;
  type: AssetType;
  owner?: AssetOwner;
  confidentiality?: number;
  integrity?: number;
  availability: number;
  criticalityScore?: number;
  criticality_score?: number;   // legacy alias — use criticalityScore
  lifecycleStatus?: LifecycleStatus;
  lifecycle_status?: string;    // legacy alias — use lifecycleStatus
  acquisitionDate?: string;
  endOfLifeDate?: string;
  warrantyExpiryDate?: string;
  ipAddress?: string;
  hostname?: string;
  createdBy?: AssetOwner;
  created_by?: AssetOwner;      // legacy alias
  createdAt?: string;
  updatedAt?: string;
}

export interface AssetIncident {
  id: string;
  title: string;
  description?: string;
  severity: IncidentSeverity;
  occurredAt: string;
  resolvedAt?: string;
  createdAt: string;
}

export interface AssetPage {
  content: Asset[];
  total_elements: number;
  total_pages: number;
  number: number;
  size: number;
}