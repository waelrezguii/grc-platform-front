import { Component, OnInit, OnDestroy } from '@angular/core';
import { NotificationService } from '../../core/services/notifications.service';
import { Notification, NotificationType } from '../../core/models/notifications.model';

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.component.html',
})
export class NotificationsComponent implements OnInit, OnDestroy {
  notifications: Notification[] = [];
  loading = false;
  totalElements = 0;
  totalPages = 0;
  currentPage = 0;
  pageSize = 20;

  // filter: undefined = all, true = read, false = unread
  filterRead: boolean | undefined = undefined;
  activeTab: 'all' | 'unread' | 'read' = 'all';

  unreadCount = 0;

  // delete confirm modal
  showDeleteModal = false;
  deleteTargetId: string | null = null;
  deleteLoading = false;

  // success/error alert
  alertMessage = '';
  alertType: 'success' | 'danger' = 'success';
  showAlert = false;
  private alertTimer: any;

  constructor(private notifService: NotificationService) {}

  ngOnInit(): void {
    this.load();
    this.loadUnreadCount();
  }

  ngOnDestroy(): void {
    if (this.alertTimer) clearTimeout(this.alertTimer);
  }

  load(): void {
    this.loading = true;
    this.notifService.getNotifications(this.filterRead, this.currentPage, this.pageSize).subscribe({
      next: (page) => {
        this.notifications = page.content;
        this.totalElements = page.totalElements;
        this.totalPages = page.totalPages;
        this.loading = false;
      },
      error: () => {
        this.showToast('Failed to load notifications.', 'danger');
        this.loading = false;
      }
    });
  }

  loadUnreadCount(): void {
    this.notifService.getUnreadCount().subscribe({
      next: (res) => this.unreadCount = res.unreadCount,
      error: () => {}
    });
  }

  setTab(tab: 'all' | 'unread' | 'read'): void {
    this.activeTab = tab;
    this.currentPage = 0;
    if (tab === 'all') this.filterRead = undefined;
    else if (tab === 'unread') this.filterRead = false;
    else this.filterRead = true;
    this.load();
  }

  markAsRead(notif: Notification): void {
    if (notif.read) return;
    this.notifService.markAsRead(notif.id).subscribe({
      next: (updated) => {
        const idx = this.notifications.findIndex(n => n.id === notif.id);
        if (idx !== -1) this.notifications[idx] = updated;
        this.unreadCount = Math.max(0, this.unreadCount - 1);
      },
      error: () => this.showToast('Failed to mark as read.', 'danger')
    });
  }

  markAllAsRead(): void {
    this.notifService.markAllAsRead().subscribe({
      next: () => {
        this.notifications = this.notifications.map(n => ({ ...n, read: true }));
        this.unreadCount = 0;
        this.showToast('All notifications marked as read.', 'success');
      },
      error: () => this.showToast('Failed to mark all as read.', 'danger')
    });
  }

  confirmDelete(id: string): void {
    this.deleteTargetId = id;
    this.showDeleteModal = true;
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
    this.deleteTargetId = null;
  }

  doDelete(): void {
    if (!this.deleteTargetId) return;
    this.deleteLoading = true;
    this.notifService.delete(this.deleteTargetId).subscribe({
      next: () => {
        const wasUnread = this.notifications.find(n => n.id === this.deleteTargetId && !n.read);
        this.notifications = this.notifications.filter(n => n.id !== this.deleteTargetId);
        this.totalElements--;
        if (wasUnread) this.unreadCount = Math.max(0, this.unreadCount - 1);
        this.showDeleteModal = false;
        this.deleteTargetId = null;
        this.deleteLoading = false;
        this.showToast('Notification deleted.', 'success');
      },
      error: () => {
        this.showToast('Failed to delete notification.', 'danger');
        this.deleteLoading = false;
      }
    });
  }

  goToPage(p: number): void {
    if (p < 0 || p >= this.totalPages) return;
    this.currentPage = p;
    this.load();
  }

  getPages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i);
  }

  // ── Icon & style helpers ──────────────────────────────────────────────────

  getIcon(type: NotificationType): string {
    const map: Record<string, string> = {
      VULNERABILITY_HIGH_CRITICALITY: 'bi-shield-exclamation',
      VULNERABILITY_CREATED: 'bi-shield-check',
      AUDIT_RECOMMENDATION_ASSIGNED: 'bi-clipboard2-check',
      COMPLIANCE_ACTION_ASSIGNED: 'bi-list-check',
      GOVERNANCE_POLICY_APPROVED: 'bi-file-earmark-check',
      TREATMENT_PLAN_APPROVED: 'bi-bandaid',
      ACTION_ASSIGNED: 'bi-person-check',
      ASSESSMENT_CREATED: 'bi-bar-chart-steps',
    };
    return map[type] ?? 'bi-bell';
  }

  getIconColor(type: NotificationType): string {
    if (type === 'VULNERABILITY_HIGH_CRITICALITY') return '#ef4444';
    if (type === 'VULNERABILITY_CREATED') return '#f97316';
    if (type.startsWith('AUDIT')) return '#8b5cf6';
    if (type.startsWith('COMPLIANCE')) return '#06b6d4';
    if (type.startsWith('GOVERNANCE')) return '#10b981';
    if (type.startsWith('TREATMENT')) return '#009688';
    if (type === 'ACTION_ASSIGNED') return '#f59e0b';
    if (type === 'ASSESSMENT_CREATED') return '#3b82f6';
    return '#6b7280';
  }

  getTypeBadge(type: NotificationType): string {
    return type.replace(/_/g, ' ').toLowerCase()
      .replace(/\b\w/g, c => c.toUpperCase());
  }

  formatDate(dateStr: string): string {
    const now = new Date();
    const d = new Date(dateStr);
    const diffMs = now.getTime() - d.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffH = Math.floor(diffMin / 60);
    if (diffH < 24) return `${diffH}h ago`;
    const diffD = Math.floor(diffH / 24);
    if (diffD < 7) return `${diffD}d ago`;
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  private showToast(message: string, type: 'success' | 'danger'): void {
    this.alertMessage = message;
    this.alertType = type;
    this.showAlert = true;
    if (this.alertTimer) clearTimeout(this.alertTimer);
    this.alertTimer = setTimeout(() => this.showAlert = false, 3500);
  }
}