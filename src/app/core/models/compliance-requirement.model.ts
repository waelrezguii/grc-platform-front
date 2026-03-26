import { Control } from './control.model';

export interface ComplianceRequirement {
  id?: number;
  title: string;
  description?: string;
  relatedStandard: string;
  framework: string;
  frameworkId?: number;
  clause: string;
  controlIds?: number[];
  linkedControls?: Control[];
  implementationStatus?: 'IMPLEMENTED' | 'PARTIALLY_IMPLEMENTED' | 'NOT_IMPLEMENTED';
  createdAt?: string;
  updatedAt?: string;
  // New fields for evidence attachments
  evidenceAttachments?: EvidenceAttachment[];
  // New field for responsible user
  responsibleUserId?: number;
  responsibleUserName?: string;
}

export interface EvidenceAttachment {
  id?: number;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadDate?: string;
  description?: string;
  fileUrl?: string;
}

export interface ComplianceFramework {
  name: string;
  description?: string;
  count?: number; // Count of requirements in this framework
} 