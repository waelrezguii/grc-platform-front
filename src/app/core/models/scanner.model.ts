export type ScannerType = 'NESSUS' | 'QUALYS' | 'OPENVAS';
export type SyncStatus  = 'RUNNING' | 'SUCCESS' | 'PARTIAL' | 'FAILED';

/** Maps VulnerabilityScannerResponseDTO — no credentials fields returned */
export interface VulnerabilityScanner {
  id: string;
  name: string;
  type: ScannerType;
  baseUrl: string;
  enabled: boolean;
  lastSyncAt?: string;   // LocalDateTime → ISO string
  createdAt: string;
  updatedAt: string;
}

/** Maps ScannerSyncLogResponseDTO */
export interface ScannerSyncLog {
  id: string;
  scannerId: string;
  scannerName?: string;
  status: SyncStatus;
  startedAt: string;
  completedAt?: string;
  totalFound?: number;
  imported?: number;
  updated?: number;
  skipped?: number;
  errorMessage?: string;
}

/** Request body for POST/PATCH /api/scanners */
export interface VulnerabilityScannerRequest {
  name: string;
  type: ScannerType;
  baseUrl: string;
  apiKey?: string;
  username?: string;
  password?: string;
  enabled: boolean;
}
