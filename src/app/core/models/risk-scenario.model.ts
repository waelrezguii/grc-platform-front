import { Asset } from './asset.model';
import { Threat } from './threat.model';

// Définition simple des interfaces si les importations posent problème
export interface Vulnerability {
  id?: number;
  name: string;
  description: string;
  status?: string;
  severity?: string;
  cveId?: string;
  lastUpdated?: Date | string;
  discoveredDate?: Date | string;
  recommendation?: string;
}

export interface RiskScenario {
  id?: number;
  name?: string;
  description?: string;
  asset: Asset;
  threat: Threat;
  vulnerability: Vulnerability;
  // Optional multi-select support for UI convenience
  threatIds?: number[];
  allAssets?: Asset[];
  vulnerabilityIds?: number[];
  impact: number;
  frequency: number;
  ownerId?: number;
  riskValue?: number; // Calculé côté serveur (impact * frequency)
  associatedAssets?: Asset[]; // Additional assets affected by this risk scenario
} 