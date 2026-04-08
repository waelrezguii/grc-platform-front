export interface Threat {
  id: string;
  name: string;
  description?: string;
  type?: string;
  origin: string;
  frequency: string;
  severity: string;
  status: string;
  vectors?: string;
  aggravatingFactors?: string;
  createdAt: string;
  updatedAt: string;
  validatedAt?: string;
  validatedBy?: string;
  createdBy?: string;
  motivation?: string;
  objectives?: string;
  assets?: { id: string; ref: string; name: string }[];
  vulnerabilities?: { id: string; title: string; criticality: string }[];
  lastReviewedAt?: string;
  nextReviewDue?: string;
  reviewNotes?: string;
}

export interface ThreatPage {
  content: Threat[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}