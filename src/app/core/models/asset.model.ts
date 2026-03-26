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

export interface Asset {
  id: string;
  name: string;
  description?: string;
  category: AssetCategory;
  type: AssetType;
  confidentiality: number;
  integrity: number;
  availability: number;
  criticality_score: number;
  lifecycle_status: string;
  created_by?: AssetOwner;
  created_at: string;
  updated_at: string;
}

export interface AssetPage {
  content: Asset[];
  total_elements: number;
  total_pages: number;
  number: number;
  size: number;
}