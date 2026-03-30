export type NotificationType =
  | 'AUDIT_RECOMMENDATION_ASSIGNED'
  | 'COMPLIANCE_ACTION_ASSIGNED'
  | 'GOVERNANCE_POLICY_APPROVED'
  | 'TREATMENT_PLAN_APPROVED'
  | 'ACTION_ASSIGNED'
  | 'ASSESSMENT_CREATED'
  | 'VULNERABILITY_HIGH_CRITICALITY'
  | 'VULNERABILITY_CREATED'
  | string;

export type NotificationEntityType =
  | 'AUDIT_RECOMMENDATION'
  | 'COMPLIANCE_ACTION_PLAN'
  | 'GOVERNANCE_POLICY'
  | 'TREATMENT_PLAN'
  | 'ACTION'
  | 'ASSESSMENT'
  | 'VULNERABILITY'
  | string;

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  entityType: NotificationEntityType;
  entityId: string;
  recipientId: string;
  read: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationPage {
  content: Notification[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
}

export interface UnreadCountResponse {
  unreadCount: number;
}