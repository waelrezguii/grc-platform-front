  # GRC Cyber Platform — Claude Code Context

  > This file is read automatically by Claude Code on startup.
  > Keep it in the root of `grccyber/`. Reference docs are in `docs/`.

  ---

  ## Stack

  - **Frontend:** Angular 18 · NgModule-based (NOT standalone) ·
  Bootstrap 5 · Bootstrap Icons · Tailwind CSS · Chart.js ·
  ngx-translate
  - **Backend:** Spring Boot 4 at `http://localhost:8080` — **FULLY
  COMPLETE, do not modify unless asked**
  - **DB:** PostgreSQL 17
  - **State:** NgRx Store installed but not yet used

  ---

  ## Auth

  - JWT stored in `localStorage` as `grc_token` and `grc_user`
  - JWT Interceptor: class-based `HttpInterceptor`, registered in
  `app.module.ts` as `HTTP_INTERCEPTORS`
  - Auth Guard: function-based `CanActivateFn` at
  `core/guards/auth.guard.ts`
  - Role Guard: factory `CanActivateFn` at `core/guards/role.guard.ts`
    - Usage: `canActivate: [authGuard, roleGuard('MANAGER', 'SUPER_ADMIN')]`
    - Not logged in → `/login`; logged in, wrong role → `/forbidden`
  - Token auto-expires ~2h, interceptor redirects to `/login` on
  401/403

  ### Roles
  `SUPER_ADMIN` · `ADMIN` · `MANAGER` · `RSSI` · `AUDITEUR` · `USER`

  ### Route Access by Role
  | Role | Routes accessible |
  |---|---|
  | Any logged-in | dashboard, assets, threats, governance, notifications, change-password |
  | MANAGER, SUPER_ADMIN | risk-scenarios, risk-register, assessments, treatment-plans, kri, reports, impact-evaluations, priority-config |
  | RSSI, SUPER_ADMIN | vulnerabilities, controls, compliance, threat-watch |
  | AUDITEUR, SUPER_ADMIN | audit |
  | ADMIN, SUPER_ADMIN | user-management |
  | SUPER_ADMIN only | scanners, archive-rules |

  ---

  ## Completed Routes

  | Path | Module | Notes |
  |---|---|---|
  | `/login`, `/register` | AuthModule | ✅ |
  | `/dashboard` | DashboardModule | ✅ Chart.js KPIs + 4×4 Risk Matrix
   |
  | `/assets` | AssetsModule | ✅ CRUD + history modal — **needs
  lifecycle + incidents tab** |
  | `/vulnerabilities` | VulnerabilitiesModule | ✅ CRUD + validate —
  **needs archive toggle + scanner badge** |
  | `/threats` | ThreatsModule | ✅ CRUD + validate — **needs review +
  objectives + asset/vuln links** |
  | `/risk-scenarios` | RiskScenariosModule | ✅ CRUD + submit +
  validate — **needs incidents tab + review + priorityScore** |
  | `/risk-register` | RiskRegisterModule | ✅ List + Heatmap 5×5 +
  Summary tabs |
  | `/assessments` | AssessmentsModule | ✅ CRUD + submit + approve +
  org/user selects |
  | `/treatment-plans` | TreatmentPlansModule | ✅ CRUD + full
  lifecycle + actions lifecycle |
  | `/controls` | ControlsModule | ✅ CRUD + implement + review +
  retire + history — **needs validate + export +
  owner/scope/scenarios** |
  | `/kri` | KriModule | ✅ CRUD + updateValue + breached tab + history
   |
  | `/governance` | GovernanceModule | ✅ Policies + Documents(upload)
  + Responsibilities |
  | `/compliance` | ComplianceModule | ✅ Frameworks + Requirements +
  Evaluations + Items + Action Plans |
  | `/audit` | AuditModule | ✅ Campaigns + Checklist + Findings +
  Recommendations (Audit Logs tab disabled) |
  | `/notifications` | NotificationsModule | ✅ Full CRUD + mark
  read/all + delete + navbar bell + 60s polling |
  | `/reports` | ReportsModule | ✅ Generate/regenerate/delete +
  client-side PDF via jsPDF |
  | `/scanners` | ScannersModule | ✅ Scanner cards + Sync Now + sync logs — SUPER_ADMIN only |
  | `/threat-watch` | ThreatWatchModule | ✅ Sources CRUD + inbox + processed tab — RSSI/SUPER_ADMIN |
  | `/priority-config` | PriorityConfigModule | ✅ Config CRUD + activate + history — MANAGER/SUPER_ADMIN |
  | `/archive-rules` | ArchiveRulesModule | ❌ **TODO** Archive rules CRUD + manual run — SUPER_ADMIN only |
  | `/impact-evaluations` | ImpactEvaluationsModule | ❌ **TODO** Impact eval CRUD + override + history — MANAGER/SUPER_ADMIN |
  | `/user-management` | UserManagementModule | ✅ User CRUD + toggle status/MFA + role/grade — ADMIN/SUPER_ADMIN |
  | `/change-password` | ChangePasswordModule | ✅ Change password form — no auth guard |
  | `/forbidden` | ForbiddenModule | ✅ Access denied error page |

  ---

  ## Pending Frontend Work (per module)

  ### Assets — enhancements needed
  - Lifecycle status badge on asset detail/list with transition buttons
    `POST /api/assets/{id}/lifecycle?status=X`
    Valid transitions: ACQUISITION → ACTIVE → MAINTENANCE → RETIRED →
  DECOMMISSIONED
  - Incidents tab on asset detail: list + create + edit + delete
    `GET/POST /api/assets/{id}/incidents` · `PATCH/DELETE
  /api/assets/{id}/incidents/{incidentId}`
    Fields: title, description, severity (LOW/MEDIUM/HIGH/CRITICAL),
  occurredAt (LocalDateTime), resolvedAt
  - Dashboard widgets: expiring assets (`GET
  /api/assets/expiring?withinDays=30`) + overdue (`GET
  /api/assets/overdue`)
  - Asset form: add `acquisitionDate`, `endOfLifeDate`,
  `warrantyExpiryDate` (date pickers), `ipAddress`, `hostname`

  ### Vulnerabilities — enhancements needed
  - "Show archived" toggle → `?archived=true` / `?archived=false`
  (default false)
  - Archived records: read-only mode, no edit buttons, "Archived" badge
  - Source badge on list: SCAN / MANUAL / CVE
  - For SCAN vulnerabilities: disable core fields in edit form, allow
  only `exploitationScenario`, `remediationPlan`, `owner`
  - Show `lastSeenAt` on SCAN vuln detail

  ### Threats — enhancements needed
  - Form: add `objectives` textarea, `motivation` textarea
  - Form: multi-select pickers for `assetIds` and `vulnerabilityIds`
  - Detail page: show linked assets and linked vulnerabilities as
  badges
  - "Review" button (VALIDATED threats only) → modal with `notes` +
  `nextReviewDue` date picker
    `POST /api/threats/{id}/review` · body: `{ notes, nextReviewDue? }`
  - List: show `nextReviewDue` badge — highlight red if past due

  ### Risk Scenarios — enhancements needed
  - Form: add `impactJustification` textarea (required for validate),
  `lessonsLearned` textarea
  - Form: add `regulatoryExposure` dropdown (1=Low, 2=Medium, 3=High,
  4=Critical)
  - List: show `priorityScore` + `priorityLevel` badge (color-coded
  LOW/MEDIUM/HIGH/CRITICAL)
  - Detail: show computed priority score + level badge
  - "Review" button → modal with `notes` + `nextReviewDue` date picker
    `POST /api/scenarios/{id}/review` · body: `{ notes, nextReviewDue?
  }`
  - List: `nextReviewDue` badge — highlight amber/red when overdue
  - Incidents tab on scenario detail: list + create + edit + delete
    `GET/POST /api/scenarios/{id}/incidents` · `PATCH/DELETE
  /api/scenarios/{id}/incidents/{incidentId}`
    Fields: title, description, severity, occurredAt (LocalDateTime),
  resolvedAt, actualImpact
  - History tab: show `versionNumber` + `changeSummary`; "View
  snapshot" button per entry
    `GET /api/scenarios/{id}/history/{historyId}`
  - "Show archived" toggle → `?archived=true`

  ### Controls — enhancements needed
  - Form: add `ownerId` user picker, `scope` text input
  - Form: change `scenarioId` (single) to `scenarioIds` (multi-select
  array)
  - Detail: show `owner`, `scope`, linked `scenarios` list,
  `validatedBy`, `validatedAt`
  - "Validate" button → `POST /api/controls/{id}/validate` (no body)
  - "Export CSV" button → `GET /api/controls/export` (triggers file
  download)
    Supports filters:
  `?categoryId=&typeId=&status=&effectiveness=&assetId=&scenarioId=`

  ### NEW — Scanners (`/scanners`)
  Scanner configuration and sync management.

  **Service:** `core/services/scanner.service.ts`
  **Endpoints:**
  GET    /api/scanners
  POST   /api/scanners        { name, type, baseUrl, apiKey, username?,
   password?, enabled }
  PATCH  /api/scanners/{id}
  DELETE /api/scanners/{id}
  POST   /api/scanners/{id}/sync     → returns ScannerSyncLog
  GET    /api/scanners/{id}/logs
  GET    /api/scanners/logs
  **UI:**
  - Scanner cards: name, type badge (NESSUS/QUALYS/OPENVAS), baseUrl,
  enabled toggle, lastSyncAt
  - "Sync Now" button → calls sync, shows result toast
  - Sync log table per scanner: startedAt, completedAt, status badge,
  totalFound, imported, updated, skipped, errorMessage

  ### NEW — Threat Watch (`/threat-watch`)
  RSS/CERT feed monitoring and threat intelligence inbox.

  **Service:** `core/services/threat-watch.service.ts`
  **Endpoints:**
  GET/POST  /api/threat-watch/sources                   { name, url,
  type, description?, enabled }
  GET       /api/threat-watch/sources/{id}
  PATCH/DELETE /api/threat-watch/sources/{id}
  POST      /api/threat-watch/sources/{id}/fetch        → manual fetch
  trigger
  GET       /api/threat-watch/entries
  ?sourceId=&processed=
  PATCH     /api/threat-watch/entries/{id}/process      {
  linkedThreatId? }
  **UI:**
  - Sources tab: CRUD cards — name, type
  (RSS/CERT_FR/CERT_ENISA/MITRE/SECTOR), enabled toggle, lastFetchAt,
  lastFetchCount, "Fetch Now" button
  - Entries inbox tab: unprocessed entries (`?processed=false`) —
  title, source name, publishedAt, external link
    - "Link to threat" → opens threat picker → calls process with
  linkedThreatId
    - "Dismiss" → calls process with no linkedThreatId
  - Processed tab: `?processed=true` with linkedThreatName if set

  ### NEW — Priority Config (`/priority-config`)
  Scenario risk prioritization weight management.

  **Service:** `core/services/priority-config.service.ts`
  **Endpoints:**
  GET/POST  /api/priority-config         { name, description?,
  likelihoodWeight, impactWeight, regulatoryExposureWeight, cvssWeight,
   alertThreshold }
  GET       /api/priority-config/{id}
  PATCH     /api/priority-config/{id}
  DELETE    /api/priority-config/{id}
  POST      /api/priority-config/{id}/activate    → no body; triggers
  batch recalc on all scenarios
  GET       /api/priority-config/{id}/history
  **UI:**
  - Config list: name, 4 weights displayed, alertThreshold, active
  badge
  - Form validation: 4 weight inputs must sum to exactly 1.0 — show
  inline error
  - "Activate" button → confirm dialog → calls activate
  - History tab per config

  ### NEW — User Management (`/user-management`)
  Full user lifecycle management.

  **Service:** `core/services/user.service.ts`
  **Model:** `core/models/user.model.ts` — `UserResponse`, `RegisterRequest`, `UpdateUserRequest`, `Role`, `Permission`, `UserSummary`
  **Endpoints:**
  GET    /api/users
  POST   /api/users/        { firstname, lastname, email, role, phoneNumber?, organisationId?, gradeId? }
  PATCH  /api/users/        { email (required), firstname?, lastname?, password?, phoneNumber?, role?, gradeId? }
  DELETE /api/users/{id}
  PATCH  /api/users/{id}/status?active=true|false
  PATCH  /api/users/{id}/mfa?enabled=true|false
  POST   /api/users/{email}/remove-role
  POST   /api/users/{email}/remove-permissions    body: string[]
  POST   /api/users/{email}/change-grade/{gradeId}
  GET    /api/roles
  GET    /api/permissions
  POST   /api/auth/change-password    { email, newPassword }
  **Constraints:**
  - Email domain enforced to `@stb.com`
  - Available roles: SUPER_ADMIN, ADMIN, MANAGER, RSSI, AUDITEUR, USER

  ---

  ### NEW — Archive Rules (`/archive-rules`)
  Automatic archiving configuration.

  **Service:** `core/services/archive-rules.service.ts`
  **Endpoints:**
  GET/POST  /api/archive-rules     { entityType, triggerStatus,
  delayDays, description?, enabled }
  GET       /api/archive-rules/{id}
  PATCH     /api/archive-rules/{id}
  DELETE    /api/archive-rules/{id}
  POST      /api/archive-rules/{id}/run    → no body; returns updated
  rule with archiveCount
  **entityType values:** VULNERABILITY, RISK_SCENARIO, TREATMENT_PLAN,
  AUDIT_CAMPAIGN, COMPLIANCE_EVALUATION
  **triggerStatus per entityType:**
  - VULNERABILITY → OPEN, IN_TREATMENT, RESOLVED, ACCEPTED
  - RISK_SCENARIO → DRAFT, UNDER_REVIEW, VALIDATED, ARCHIVED
  - TREATMENT_PLAN → DRAFT, APPROVED, IN_PROGRESS, COMPLETED, CANCELLED
  - AUDIT_CAMPAIGN → PLANNED, IN_PROGRESS, UNDER_REVIEW, COMPLETED,
  CANCELLED
  - COMPLIANCE_EVALUATION → PLANNED, IN_PROGRESS, COMPLETED, CANCELLED

  **UI:**
  - Table: entityType, triggerStatus, delayDays, enabled badge,
  lastRunAt, lastRunArchived
  - Form: entityType dropdown → filters triggerStatus dropdown
  dynamically
  - "Run Now" button → calls run, shows toast with count

  ### NEW — Impact Evaluations (`/impact-evaluations`)
  Composite risk scoring linking vulnerabilities to scenarios.

  **Service:** `core/services/impact-evaluation.service.ts`
  **Endpoints:**
  GET    /api/impact-evaluations
  ?vulnerabilityId=&scenarioId=
  GET    /api/impact-evaluations/{id}
  POST   /api/impact-evaluations              { vulnerabilityId,
  scenarioId, exploitationContext }
  PATCH  /api/impact-evaluations/{id}         { exploitationContext? }
  or { overrideScore, overrideJustification }
  DELETE /api/impact-evaluations/{id}
  GET    /api/impact-evaluations/{id}/history
  **Score formula (read-only, computed by backend):**
  `computedScore = 0.4×cvss + 0.4×(assetCriticality/16×10) +
  0.2×((exploitationContext-1)/3×10)`
  `exploitationContext`: 1=Low, 2=Medium, 3=High, 4=Critical

  **UI:**
  - Form: vulnerability picker, scenario picker, exploitationContext
  dropdown (1–4)
  - Show `computedScore` (read-only) + `effectiveScore` prominently
  - "Override" toggle → reveals `overrideScore` input +
  `overrideJustification` textarea
  - If override active: show crossed-out computedScore, overriddenBy +
  overriddenAt
  - To clear override: PATCH with `overrideJustification: ""`
  - History tab: changedAt, changedBy, changeSummary, effectiveScore
  snapshot

  ---

  ## Project Structure

  grccyber/src/app/
  ├── app.module.ts              # Main NgModule — all feature modules lazy-loaded
  ├── app-routing.module.ts      # Lazy routes with canActivate: [authGuard] + roleGuard
  ├── app.component.ts           # Has notifUnreadCount + 60s polling for bell badge
  ├── app.component.html         # Navbar with bell icon + unread badge + language switcher
  ├── components/
  │   ├── auth/                  ✅
  │   ├── dashboard/             ✅ KPIs + Risk Matrix
  │   ├── assets/                ✅ (needs lifecycle + incidents)
  │   ├── vulnerabilities/       ✅ (needs archive toggle + scanner badge)
  │   ├── threats/               ✅ (needs review + objectives + links)
  │   ├── risk-scenarios/        ✅ (needs incidents + review + priority)
  │   ├── risk-register/         ✅
  │   ├── assessments/           ✅
  │   ├── treatment-plans/       ✅
  │   ├── controls/              ✅ (needs validate + export + owner/scope/scenarioIds)
  │   ├── kri/                   ✅
  │   ├── governance/            ✅
  │   ├── compliance/            ✅
  │   ├── audit/                 ✅ (Audit Logs tab disabled)
  │   ├── notifications/         ✅
  │   ├── reports/               ✅
  │   ├── scanners/              ✅ Scanner cards + Sync Now + sync logs
  │   ├── threat-watch/          ✅ Sources CRUD + inbox + processed tab
  │   ├── priority-config/       ✅ Config CRUD + activate + history
  │   ├── archive-rules/         ❌ TODO (stub — empty component)
  │   ├── impact-evaluations/    ❌ TODO (stub — empty component)
  │   ├── user-management/       ✅ User CRUD + toggle status/MFA
  │   ├── change-password/       ✅ Change password form
  │   ├── forbidden/             ✅ Access denied error page
  │   └── language-switcher/     ✅ i18n switcher component (used in navbar)
  ├── core/
  │   ├── guards/
  │   │   ├── auth.guard.ts       # function-based CanActivateFn
  │   │   └── role.guard.ts       # factory: roleGuard(...roles) → CanActivateFn
  │   ├── interceptors/jwt.interceptor.ts
  │   ├── models/
  │   │   ├── auth.model.ts
  │   │   ├── dashboard.model.ts
  │   │   ├── asset.model.ts              ← add: lifecycleStatus,
  acquisitionDate, endOfLifeDate, warrantyExpiryDate, ipAddress,
  hostname; add AssetIncident interface
  │   │   ├── vulnerability.model.ts      ← add: source, owner,
  exploitationScenario, remediationPlan, lastSeenAt, archived
  │   │   ├── threat.model.ts             ← add: motivation,
  objectives, assets[], vulnerabilities[], lastReviewedAt,
  nextReviewDue, reviewNotes
  │   │   ├── risk-scenario.model.ts      ← add: impactJustification,
  lessonsLearned, regulatoryExposure, priorityScore, priorityLevel,
  lastReviewedAt, nextReviewDue; add ScenarioIncident interface
  │   │   ├── risk-register.model.ts
  │   │   ├── assessment.model.ts
  │   │   ├── treatment-plan.model.ts
  │   │   ├── control.model.ts            ← add: owner (UserSummary),
  scope, scenarios (ScenarioSummary[]), validatedBy, validatedAt;
  change scenarioId → scenarioIds
  │   │   ├── kri.model.ts
  │   │   ├── governance.model.ts
  │   │   ├── compliance.model.ts
  │   │   ├── audit.model.ts
  │   │   ├── notification.model.ts
  │   │   ├── report.model.ts
  │   │   ├── scanner.model.ts            ✅ VulnerabilityScanner, ScannerSyncLog
  │   │   ├── threat-watch.model.ts       ✅ ThreatWatchSource, ThreatWatchEntry
  │   │   ├── priority-config.model.ts    ✅ ScenarioPriorityConfig, ScenarioPriorityConfigRequest, ScenarioPriorityConfigPage, PriorityConfigHistory
  │   │   ├── archive-rule.model.ts       ✅ ArchiveRule, ArchivableEntityType
  │   │   ├── impact-evaluation.model.ts  ✅ ImpactEvaluation, ImpactEvaluationHistory
  │   │   ├── user.model.ts               ✅ UserResponse, User, RegisterRequest, UpdateUserRequest, Role, Permission, UserSummary
  │   │   ├── organisation-unit.model.ts  ✅ OrganisationUnit, OrganisationUnitTree, UnitType
  │   │   └── shared-interfaces.ts        # AnnexControl, SoAEntry, SoAStatus — avoids circular imports
  │   └── services/
  │       ├── auth.service.ts
  │       ├── dashboard.service.ts
  │       ├── asset.service.ts            ← add: lifecycle(),
  getExpiring(), getOverdue(), getIncidents(), createIncident(),
  updateIncident(), deleteIncident()
  │       ├── vulnerability.service.ts    ← add: archived param to getAll()
  │       ├── threat.service.ts           ← add: review()
  │       ├── risk-scenario.service.ts    ← add: review(),
  getIncidents(), createIncident(), updateIncident(), deleteIncident(),
  getHistoryVersion()
  │       ├── risk-register.service.ts
  │       ├── assessment.service.ts
  │       ├── treatment-plan.service.ts
  │       ├── control.service.ts          ← add: validate(), exportCsv()
  │       ├── kri.service.ts
  │       ├── governance.service.ts
  │       ├── compliance.service.ts
  │       ├── audit.service.ts
  │       ├── notification.service.ts
  │       ├── report.service.ts
  │       ├── report-pdf.service.ts
  │       ├── scanner.service.ts          ✅
  │       ├── threat-watch.service.ts     ✅
  │       ├── priority-config.service.ts  ✅
  │       ├── archive-rules.service.ts    ✅ (service exists; component is stub)
  │       ├── impact-evaluation.service.ts ✅ (service exists; component is stub)
  │       ├── user.service.ts             ✅ User CRUD + toggle + roles/permissions
  │       └── organisation-unit.service.ts ✅ Org hierarchy (uses port 8081 fallback)
  └── store/                     # NgRx — installed, not yet used

  ---

  ## Model Interfaces — What to Add / Already Added

  > Models marked ✅ are already complete in the codebase. Only the
  > ones marked ← still need changes applied.

  ### asset.model.ts — add
  ```typescript
  export type LifecycleStatus = 'ACQUISITION' | 'ACTIVE' |
  'MAINTENANCE' | 'RETIRED' | 'DECOMMISSIONED';
  export type IncidentSeverity = 'LOW' | 'MEDIUM' | 'HIGH' |
  'CRITICAL';

  // Add to Asset interface:
  lifecycleStatus?: LifecycleStatus;
  acquisitionDate?: string;
  endOfLifeDate?: string;
  warrantyExpiryDate?: string;
  ipAddress?: string;
  hostname?: string;

  export interface AssetIncident {
    id: string;
    title: string;
    description?: string;
    severity: IncidentSeverity;
    occurredAt: string;      // LocalDateTime → send as
  "2026-04-01T00:00:00"
    resolvedAt?: string;
    createdAt: string;
  }

  vulnerability.model.ts — add

  export type VulnerabilitySource = 'SCAN' | 'MANUAL' | 'CVE';

  // Add to Vulnerability interface:
  source?: VulnerabilitySource;
  owner?: { id: string; firstname: string; lastname: string; email:
  string };
  exploitationScenario?: string;
  remediationPlan?: string;
  lastSeenAt?: string;
  archived?: boolean;

  threat.model.ts — add

  // Add to Threat interface:
  motivation?: string;
  objectives?: string;
  assets?: { id: string; ref: string; name: string }[];
  vulnerabilities?: { id: string; title: string; criticality: string
  }[];
  lastReviewedAt?: string;
  nextReviewDue?: string;
  reviewNotes?: string;

  risk-scenario.model.ts — add

  export type PriorityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  export type IncidentSeverity = 'LOW' | 'MEDIUM' | 'HIGH' |
  'CRITICAL';

  // Add to RiskScenario interface:
  impactJustification?: string;
  lessonsLearned?: string;
  regulatoryExposure?: number;   // 1-4
  priorityScore?: number;        // 0-100
  priorityLevel?: PriorityLevel;
  lastReviewedAt?: string;
  nextReviewDue?: string;
  reviewNotes?: string;
  archived?: boolean;

  export interface ScenarioIncident {
    id: string;
    title: string;
    description?: string;
    severity: IncidentSeverity;
    occurredAt: string;
    resolvedAt?: string;
    actualImpact?: string;
    createdAt: string;
  }

  control.model.ts — update

  // Change scenarioId?: string → scenarioIds?: string[]
  // Add to Control interface:
  owner?: { id: string; firstname: string; lastname: string; email:
  string };
  scope?: string;
  scenarios?: { id: string; name: string }[];
  validatedBy?: string;
  validatedAt?: string;

  scanner.model.ts — ✅ DONE (VulnerabilityScanner, ScannerSyncLog)

  threat-watch.model.ts — ✅ DONE (ThreatWatchSource, ThreatWatchEntry)

  priority-config.model.ts — ✅ DONE (ScenarioPriorityConfig,
  ScenarioPriorityConfigRequest, ScenarioPriorityConfigPage,
  PriorityConfigHistory; note: model also has `updatedAt` field)

  archive-rule.model.ts — ✅ DONE

  export type ArchivableEntityType =
    'VULNERABILITY' | 'RISK_SCENARIO' | 'TREATMENT_PLAN' |
  'AUDIT_CAMPAIGN' | 'COMPLIANCE_EVALUATION';

  export interface ArchiveRule {
    id: string;
    entityType: ArchivableEntityType;
    triggerStatus: string;
    delayDays: number;
    description?: string;
    enabled: boolean;
    lastRunAt?: string;
    lastRunArchived?: number;
  }

  impact-evaluation.model.ts — ✅ DONE (ImpactEvaluation, ImpactEvaluationHistory)

  user.model.ts — ✅ DONE
  UserResponse · User · RegisterRequest · UpdateUserRequest · Role · Permission · UserSummary

  organisation-unit.model.ts — ✅ DONE
  OrganisationUnit · OrganisationUnitTree
  UnitType: CONSEIL | DG | DIRECTION_CENTRALE | DIRECTION | POLE | BRANCHE | ENTITE | ORGANE

  ---
  API

  - Base URL: `environment.apiUrl` (dev: http://localhost:8080 · prod: set in src/environments/environment.prod.ts)
  - Org-unit service uses `environment.orgApiUrl` (dev: http://localhost:8081)
  - All responses are camelCase — use camelCase in models
  - Asset POST body also uses camelCase (categoryId, typeId) — the old
  snake_case note is incorrect
  - Uploaded files served at: `${environment.apiUrl}/uploads/governance/...`
  - occurredAt / resolvedAt fields (incidents) must be sent as full ISO
   datetime: "2026-04-01T00:00:00"

  ---
  Backend Config

  spring.datasource.url=jdbc:postgresql://localhost:5432/riskbd
  spring.datasource.username=postgres
  spring.jpa.hibernate.ddl-auto=update

  Known Backend Issues

  - Audit Logs — AuditLogRepository.findAllWithFilters fails with
  PostgreSQL type inference on LocalDateTime. Tab is disabled in
  frontend.
  - CORS — SecurityConfig.java must include PATCH in allowed methods.
  If reset: List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")

  Enum Reference

  LifecycleStatus:      ACQUISITION | ACTIVE | MAINTENANCE | RETIRED |
  DECOMMISSIONED
  IncidentSeverity:     LOW | MEDIUM | HIGH | CRITICAL
  VulnerabilitySource:  SCAN | MANUAL | CVE
  VulnCriticality:      LOW | MEDIUM | HIGH | CRITICAL
  VulnStatus:           OPEN | IN_TREATMENT | RESOLVED | ACCEPTED
  TreatmentStrategy:    REDUCE | ACCEPT | TRANSFER | AVOID
  TreatmentPlanStatus:  DRAFT | APPROVED | IN_PROGRESS | COMPLETED |
  CANCELLED
  ControlStatus:        PLANNED | IMPLEMENTED | UNDER_REVIEW | RETIRED
  ControlEffectiveness: INEFFECTIVE | PARTIAL | LARGELY_EFFECTIVE |
  FULLY_EFFECTIVE
  KriStatus:            NORMAL | WARNING | BREACH
  DocumentStatus:       DRAFT | PUBLISHED | ARCHIVED | OBSOLETE
  PolicyStatus:         DRAFT | UNDER_REVIEW | APPROVED | DEPRECATED
  AuditCampaignStatus:  PLANNED | IN_PROGRESS | UNDER_REVIEW |
  COMPLETED | CANCELLED
  FindingStatus:        OPEN | IN_PROGRESS | RESOLVED | ACCEPTED
  RecommendationStatus: OPEN | IN_PROGRESS | IMPLEMENTED | CANCELLED
  FrameworkType:        INTERNATIONAL_STANDARD | INDUSTRY_STANDARD |
  REGULATION | INTERNAL_POLICY
  PriorityLevel:        LOW (0-25) | MEDIUM (26-50) | HIGH (51-75) |
  CRITICAL (76-100)
  ScannerType:          NESSUS | QUALYS | OPENVAS
  SyncStatus:           RUNNING | SUCCESS | PARTIAL | FAILED
  WatchSourceType:      RSS | CERT_FR | CERT_ENISA | MITRE | SECTOR
  ArchivableEntityType: VULNERABILITY | RISK_SCENARIO | TREATMENT_PLAN
  | AUDIT_CAMPAIGN | COMPLIANCE_EVALUATION
  ReportType:           ASSESSMENT_SUMMARY | RISK_MATRIX |
  TREATMENT_STATUS | CONTROL_EFFECTIVENESS | VULNERABILITY_SUMMARY |
  EXECUTIVE_SUMMARY
  ReportStatus:         GENERATING | READY | FAILED
  UnitType:             CONSEIL | DG | DIRECTION_CENTRALE | DIRECTION | POLE | BRANCHE | ENTITE | ORGANE
  UserRole:             SUPER_ADMIN | ADMIN | MANAGER | RSSI | AUDITEUR | USER

  ---
  Design System

  Dark cyber glassmorphism. Colors:

  --cyber-green-primary: #009688
  background:            #0f1419 / #1a2332

  Global classes in src/styles.scss

  .dashboard-card         glassmorphism card
  .kpi-card               KPI card container
  .kpi-icon / .kpi-content / .kpi-value / .kpi-label
  .risk-badge             + .badge-critical/high/medium/low/default
  .status-badge           + .badge-open/progress/resolved/accepted/acti
  ve/maintenance/retired/default
  .page-header
  .btn-outline-warning/danger/success/info
  .btn-sm

  Critical CSS Rule — Self-Contained Components

  For components with complex layouts, do NOT rely on .dashboard-card
  for border/background. Write self-contained SCSS:

  // ✅ Always do this in new components
  .my-card {
    background: rgba(255,255,255,0.035);
    border: 1px solid rgba(0,150,136,0.18);
    border-radius: 14px;
    backdrop-filter: blur(12px);
  }

  Critical CSS Rule — No 8-digit Hex in Bindings

  NEVER use [style.background]="hexColor + '22'" — 8-digit hex is
  unreliable in some Chromium versions. Use BEM modifier classes with
  rgba() in SCSS instead.

  // ✅ Correct
  .icon--critical { background: rgba(239,68,68,0.13); i { color:
  #ef4444; } }

  // ❌ Wrong
  [style.background]="'#ef4444' + '22'"

  ---
  Architecture Rules — Never Violate

  1. NEVER use standalone: true — always NgModule-based
  2. NEVER use ChangeDetectorRef — zone.js handles detection
  3. NEVER call methods in *ngFor/*ngIf that return new objects/arrays
  — pre-compute into properties
  4. ALWAYS add canActivate: [authGuard] to protected routes; add
  roleGuard(...roles) for role-restricted routes
  5. ALWAYS import ReactiveFormsModule in feature modules with forms
  6. ALWAYS import FormsModule in feature modules with [(ngModel)]
  7. Backend returns camelCase — use camelCase in models
  8. Chart.js is registered globally in dashboard.component.ts — do not
   re-register

  Performance Rule (Critical — caused dashboard lag)

  // ❌ WRONG — Angular calls this on every change detection tick
  *ngFor="let row of buildRows()"  // method call = rebuilds array
  every tick

  // ✅ CORRECT — property access, zero cost
  *ngFor="let row of rows"         // set this.rows once after data
  loads

  ---
  New Module Checklist

  1. Model (src/app/core/models/xxx.model.ts)

  export interface Xxx { id: string; /* ... */ }
  export interface XxxPage {
    content: Xxx[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
  }

  2. Service (src/app/core/services/xxx.service.ts)

  @Injectable({ providedIn: 'root' })
  export class XxxService {
    private base = `${environment.apiUrl}/api/xxx`;
    constructor(private http: HttpClient) {}
    getAll(page = 0, size = 20): Observable<XxxPage> {
      return this.http.get<XxxPage>(this.base, {
        params: new HttpParams().set('page', page).set('size', size)
      });
    }
    create(dto: any): Observable<Xxx> { return
  this.http.post<Xxx>(this.base, dto); }
    update(id: string, dto: any): Observable<Xxx> { return
  this.http.patch<Xxx>(`${this.base}/${id}`, dto); }
    delete(id: string): Observable<any> { return
  this.http.delete(`${this.base}/${id}`); }
  }
  // Always import environment at the top:
  // import { environment } from '../../../environments/environment';

  3. Module (src/app/components/xxx/xxx.module.ts)

  @NgModule({
    declarations: [XxxComponent],
    imports: [
      CommonModule,
      ReactiveFormsModule,   // if forms used
      FormsModule,           // if [(ngModel)] used
      RouterModule.forChild([{ path: '', component: XxxComponent }])
    ]
  })
  export class XxxModule {}

  4. Route (app-routing.module.ts)

  // Any logged-in user:
  {
    path: 'xxx',
    canActivate: [authGuard],
    loadChildren: () => import('./components/xxx/xxx.module').then(m => m.XxxModule)
  }
  // Role-restricted (import roleGuard from core/guards/role.guard.ts):
  {
    path: 'xxx',
    canActivate: [authGuard, roleGuard('MANAGER', 'SUPER_ADMIN')],
    loadChildren: () => import('./components/xxx/xxx.module').then(m => m.XxxModule)
  }

  5. Navbar link (app.component.html)

  <a class="nav-link ms-2" routerLink="/xxx" routerLinkActive="active">
    <i class="bi bi-icon-name me-1"></i>
    <span>Label</span>
  </a>

  6. Modal Pattern

  <!-- Use *ngIf + custom backdrop, NOT Bootstrap JS modals -->
  <div class="my-backdrop" *ngIf="showModal" (click)="close()"></div>
  <div class="my-modal" *ngIf="showModal">
    <div class="my-modal__box" 
  (click)="$event.stopPropagation()">...</div>
  </div>

  ---
  Third-Party Dependencies Added

  # Installed — already in package.json
  npm install jspdf

  angular.json → projects.grccyber.architect.build.options.scripts:
  ["node_modules/jspdf/dist/jspdf.umd.min.js"]

  ---
  Reference Docs

  ┌─────────────────────────────┬───────────────────────────────────┐
  │            File             │           What's inside           │
  ├─────────────────────────────┼───────────────────────────────────┤
  │ docs/notifications.md       │ Full API, payload shape, color    │
  │                             │ map, navbar bell integration      │
  ├─────────────────────────────┼───────────────────────────────────┤
  │                             │ All 6 payload shapes, jsPDF       │
  │ docs/reports.md             │ setup, PDF contents per report    │
  │                             │ type                              │
  ├─────────────────────────────┼───────────────────────────────────┤
  │ docs/dashboard-fixes.md     │ Root cause + fix for grey charts, │
  │                             │  blank chart, lag, NG8107         │
  ├─────────────────────────────┼───────────────────────────────────┤
  │ docs/backend-fixes.md       │ CORS PATCH fix, Audit Logs bug    │
  │                             │ details, all enum values          │
  ├─────────────────────────────┼───────────────────────────────────┤
  │                             │ Color tokens, SCSS patterns,      │
  │ docs/design-system.md       │ modal pattern, Chart.js dark      │
  │                             │ theme                             │
  ├─────────────────────────────┼───────────────────────────────────┤
  │ docs/routes-and-services.md │ Every route, endpoint, service    │
  │                             │ file, and model file              │
  └─────────────────────────────┴───────────────────────────────────┘

  ---

  ## DevSecOps

  ### 1 — Environment Files ✅
  All backend URLs are in `src/environments/`:

  | File | Used when |
  |---|---|
  | `src/environments/environment.ts` | `ng serve` (dev) |
  | `src/environments/environment.prod.ts` | `ng build --configuration production` |

  Fields:
  ```
  apiUrl:    'http://localhost:8080'   ← update prod file with real URL
  orgApiUrl: 'http://localhost:8081'   ← org-unit service only
  ```

  `angular.json` production config has `fileReplacements` to swap the file at build time.
  **Never hardcode `http://localhost:8080` in services or components** — always use `environment.apiUrl`.

  ### 2 — Dependency Audit ✅
  `.github/workflows/audit.yml` — runs on every push/PR to main & master.

  - Blocking: `npm audit --omit=dev --audit-level=critical`
  - Informational: `npm audit --omit=dev --audit-level=high || true`

  Known HIGH CVEs in `@angular/core` / `@angular/common` (Angular 18 XSS) require
  Angular 18 → 21 upgrade (breaking). When that upgrade happens, raise the blocking
  step to `--audit-level=high`.

  ### 3 — CI/CD Pipeline ✅
  `.github/workflows/ci.yml` — four jobs on every push/PR to main & master:

  | Job | What it does | Blocks on |
  |---|---|---|
  | `build` | `ng build --configuration production` | compile error |
  | `docker` | `docker build -t grccyber:ci .` | Dockerfile / nginx breakage |
  | `lint` | `ng lint` | any new lint **error** |
  | `audit` | see above | CRITICAL CVE |

  ESLint config: `eslint.config.js` (angular-eslint v18).
  - Errors: Angular selector rules, `eqeqeq` in templates, standard JS errors.
  - Warnings (tech-debt, fix incrementally): `no-explicit-any` (317), accessibility
    rules (386 label, 30 focus, 30 keyboard), `elements-content` (89), `no-empty-function` (41).

  ### 4 — Docker + nginx ✅

  | File | Purpose |
  |---|---|
  | `Dockerfile` | Two-stage: `node:20-alpine` builds, `nginxinc/nginx-unprivileged:alpine` serves |
  | `nginx.conf` | SPA routing, gzip, `server_tokens off`, security headers |
  | `.dockerignore` | Excludes `node_modules`, `dist`, `.git`, `.angular` |

  The container runs as **UID 101 (non-root)** on **port 8080**.

  Security headers on every response:
  ```
  X-Frame-Options:        DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy:        no-referrer
  Permissions-Policy:     camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; script-src 'self';
                            style-src 'self' 'unsafe-inline';
                            img-src 'self' data: blob:;
                            connect-src 'self' https:;
                            frame-ancestors 'none'; object-src 'none'
  ```

  **TODO when production URL is known:** replace `connect-src 'self' https:` in
  `nginx.conf` with `connect-src 'self' https://api.your-domain.com`.

  ### 5 — localStorage JWT Risk (documented) ✅
  JWT is stored in `localStorage` (`grc_token`, `grc_user`). This is readable by any
  JavaScript on the page — an XSS attack can steal the token.

  **Current risk level:** Medium. The Angular 18 XSS CVEs in prod deps (see §2) make
  this more relevant until the Angular upgrade is done.

  **Safer alternative (requires backend change):** switch to `httpOnly` cookies set
  by the backend. The interceptor in `core/interceptors/jwt.interceptor.ts` would
  then be removed; the browser sends the cookie automatically on every request.
  This is the recommended path when the backend is next revisited.