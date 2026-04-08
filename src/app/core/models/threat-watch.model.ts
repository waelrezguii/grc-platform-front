export type WatchSourceType = 'RSS' | 'CERT_FR' | 'CERT_ENISA' | 'MITRE' | 'SECTOR';

/** Maps ThreatWatchSourceResponseDTO */
export interface ThreatWatchSource {
  id: string;
  name: string;
  url: string;
  type: WatchSourceType;
  description?: string;
  enabled: boolean;
  lastFetchAt?: string;     // LocalDateTime → ISO string
  lastFetchCount?: number;
  createdAt: string;
  updatedAt: string;
}

/** Maps ThreatWatchEntryResponseDTO */
export interface ThreatWatchEntry {
  id: string;
  sourceId: string;
  sourceName: string;
  title: string;
  summary?: string;
  entryUrl: string;
  publishedAt?: string;     // LocalDateTime → ISO string
  processed: boolean;
  processedBy?: string;
  processedAt?: string;
  linkedThreatId?: string;
  linkedThreatName?: string;
  createdAt: string;
}

export interface ThreatWatchSourcePage {
  content: ThreatWatchSource[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface ThreatWatchEntryPage {
  content: ThreatWatchEntry[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

/** Request body for POST/PATCH /api/threat-watch/sources */
export interface ThreatWatchSourceRequest {
  name: string;
  url: string;
  type: WatchSourceType;
  description?: string;
  enabled?: boolean;
}

/** Request body for PATCH /api/threat-watch/entries/{id}/process */
export interface ThreatWatchProcessRequest {
  linkedThreatId?: string;  // omit or null = dismiss
}
