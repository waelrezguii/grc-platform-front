# Notifications Module

## Endpoints (all require JWT)

| Method | URL | Description |
|---|---|---|
| GET | `/api/notifications` | Paginated list. Params: `read` (bool), `page`, `size` |
| GET | `/api/notifications/unread-count` | Returns `{ unreadCount: number }` |
| PATCH | `/api/notifications/{id}/read` | Mark one as read → returns updated Notification |
| PATCH | `/api/notifications/read-all` | Mark all as read → returns `{ code, message }` |
| DELETE | `/api/notifications/{id}` | Delete → returns `{ code, message }` |

## Model

```typescript
interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;       // e.g. "VULNERABILITY_HIGH_CRITICALITY"
  entityType: NotificationEntityType; // e.g. "VULNERABILITY"
  entityId: string;
  recipientId: string;
  read: boolean;
  readAt: string | null;
  createdAt: string;
}

interface NotificationPage {
  content: Notification[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
```

## Files

```
src/app/components/notifications/
├── notifications.module.ts       NgModule, no ReactiveFormsModule needed
├── notifications.component.ts    All logic
├── notifications.component.html  BEM template
└── notifications.component.scss  Fully self-contained BEM SCSS

src/app/core/models/notification.model.ts
src/app/core/services/notification.service.ts
```

## Route (app-routing.module.ts)

```typescript
{
  path: 'notifications',
  canActivate: [authGuard],
  loadChildren: () =>
    import('./components/notifications/notifications.module')
      .then(m => m.NotificationsModule)
}
```

## Navbar Bell (app.component.html)

```html
<a routerLink="/notifications" class="nav-bell" routerLinkActive="nav-bell-active" title="Notifications">
  <i class="bi bi-bell"></i>
  <span *ngIf="notifUnreadCount > 0" class="bell-badge">
    {{ notifUnreadCount > 99 ? '99+' : notifUnreadCount }}
  </span>
</a>
```

## Unread Count Polling (app.component.ts)

- `notifUnreadCount = 0` property
- `fetchUnreadCount()` called on every NavigationEnd + every 60s via `interval(60_000)`
- Resets to 0 on `logout()`
- Bell badge CSS in `app.component.scss` (`.nav-bell`, `.bell-badge`, `@keyframes bell-ring`)

## UI Features

- 3 tabs: All / Unread / Read (maps to `?read=` query param)
- Per-notification Mark as Read + Delete with confirm modal
- Mark All as Read button (only shown when unreadCount > 0)
- Color-coded icons per notification type:
  - `VULNERABILITY_HIGH_CRITICALITY` → red `#ef4444`
  - `VULNERABILITY_CREATED` → orange `#f97316`
  - `AUDIT_*` → purple `#8b5cf6`
  - `COMPLIANCE_*` → cyan `#06b6d4`
  - `GOVERNANCE_*` → teal `#10b981`
  - `TREATMENT_*` → green `#009688`
  - `ACTION_ASSIGNED` → amber `#f59e0b`
  - `ASSESSMENT_CREATED` → blue `#3b82f6`
- Relative timestamps (just now / 5m ago / 2h ago / 3d ago)
- Pagination when `totalPages > 1`

## CSS Notes

**CRITICAL:** Icon colors use BEM modifier classes, NOT `[style.background]="hexColor + '22'"`.
8-digit hex opacity is unreliable. Pattern:
```scss
.notif-icon--vuln-high { background: rgba(#ef4444, 0.13); border-color: rgba(#ef4444, 0.28); i { color: #ef4444; } }
```