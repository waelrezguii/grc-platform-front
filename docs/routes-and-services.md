# Routes & Services Reference

## All Frontend Routes

| Path | Module | Guard | Notes |
|---|---|---|---|
| `/login` | AuthModule | — | |
| `/register` | AuthModule | — | |
| `/dashboard` | DashboardModule | authGuard | Chart.js KPIs + Risk Matrix |
| `/assets` | AssetsModule | authGuard | CRUD + history modal |
| `/vulnerabilities` | VulnerabilitiesModule | authGuard | CRUD + validate |
| `/threats` | ThreatsModule | authGuard | CRUD + validate |
| `/risk-scenarios` | RiskScenariosModule | authGuard | CRUD + submit + validate |
| `/risk-register` | RiskRegisterModule | authGuard | List + Heatmap 5×5 + Summary tabs |
| `/assessments` | AssessmentsModule | authGuard | CRUD + submit + approve |
| `/treatment-plans` | TreatmentPlansModule | authGuard | CRUD + full lifecycle + actions |
| `/controls` | ControlsModule | authGuard | CRUD + implement + review + retire |
| `/kri` | KriModule | authGuard | CRUD + updateValue + breached tab |
| `/governance` | GovernanceModule | authGuard | Policies + Documents + Responsibilities |
| `/compliance` | ComplianceModule | authGuard | Frameworks + Evaluations + Action Plans |
| `/audit` | AuditModule | authGuard | Campaigns + Checklist + Findings + Recommendations |
| `/notifications` | NotificationsModule | authGuard | ✅ Added this session |
| `/reports` | ReportsModule | authGuard | ✅ Added this session |

## All Backend Endpoints

### Auth
- `POST /api/auth/login` — public

### Assets
- `GET/POST /api/assets`
- `GET/PUT/DELETE /api/assets/{id}`
- POST body uses `category_id` and `type_id` (snake_case — exception to camelCase rule)

### Vulnerabilities
- `GET/POST /api/vulnerabilities`
- `GET/PUT/DELETE /api/vulnerabilities/{id}`
- `POST /api/vulnerabilities/{id}/validate`

### Threats
- `GET/POST /api/threats`
- `GET/PUT/DELETE /api/threats/{id}`
- `POST /api/threats/{id}/validate`

### Risk Scenarios
- `GET/POST /api/scenarios`
- `GET/PUT/DELETE /api/scenarios/{id}`
- `POST /api/scenarios/{id}/submit`
- `POST /api/scenarios/{id}/validate`

### Risk Register
- `GET /api/risk-register`

### Assessments
- `GET/POST /api/assessments`
- `GET/PUT/DELETE /api/assessments/{id}`
- `POST /api/assessments/{id}/submit`
- `POST /api/assessments/{id}/approve`
- `GET /api/organisations` — for select dropdown
- `GET /api/users` — for select dropdown

### Treatment Plans
- `GET/POST /api/treatment-plans`
- `GET/PUT/DELETE /api/treatment-plans/{id}`
- Full lifecycle endpoints (submit, approve, start, complete, cancel)
- Actions: `GET/POST /api/treatment-plans/{id}/actions`

### Controls
- `GET/POST /api/controls`
- `GET/PUT/DELETE /api/controls/{id}`
- `POST /api/controls/{id}/implement`
- `POST /api/controls/{id}/review`
- `POST /api/controls/{id}/retire`
- `GET /api/controls/{id}/history`
- `GET /api/controls/categories`
- `GET /api/controls/types`

### KRI
- `GET/POST /api/kris`
- `GET/PUT/DELETE /api/kris/{id}`
- `POST /api/kris/{id}/update-value`
- `GET /api/kris/breached`
- `GET /api/kris/summary`
- `GET /api/kris/categories`

### Governance
- `GET/POST /api/governance/policies`
- `GET/POST /api/governance/documents` (multipart upload)
- `GET/POST /api/governance/responsibilities`

### Compliance
- `GET/POST /api/compliance/frameworks`
- `GET/POST /api/compliance/requirements`
- `GET/POST /api/compliance/evaluations`
- `GET/POST /api/compliance/items`
- `GET/POST /api/compliance/action-plans`

### Audit
- `GET/POST /api/audit/campaigns`
- `GET/POST /api/audit/checklist`
- `GET/POST /api/audit/findings`
- `GET/POST /api/audit/recommendations`
- `GET /api/audit-logs` — DISABLED (backend bug, see backend-fixes.md)

### Notifications ✅
- `GET /api/notifications` — params: `read`, `page`, `size`
- `GET /api/notifications/unread-count`
- `PATCH /api/notifications/{id}/read`
- `PATCH /api/notifications/read-all`
- `DELETE /api/notifications/{id}`

### Reports ✅
- `GET /api/reports` — params: `type`, `status`, `assessmentId`, `organisationId`, `page`, `size`, `sortBy`, `sortDir`
- `GET /api/reports/{id}`
- `POST /api/reports/generate`
- `POST /api/reports/{id}/regenerate`
- `DELETE /api/reports/{id}`

## All Services

```
core/services/
├── auth.service.ts
├── dashboard.service.ts
├── asset.service.ts
├── vulnerability.service.ts
├── threat.service.ts
├── risk-scenario.service.ts
├── risk-register.service.ts
├── assessment.service.ts       ← getOrganisations(), getUsers()
├── treatment-plan.service.ts   ← full lifecycle + actions lifecycle
├── control.service.ts          ← implement, review, retire, getCategories, getTypes
├── kri.service.ts              ← getBreached, getSummary, updateValue, getCategories
├── governance.service.ts       ← policies, documents(upload), responsibilities
├── compliance.service.ts       ← frameworks, requirements, evaluations, items, action-plans
├── audit.service.ts            ← campaigns, checklist, findings, recommendations, audit-logs
├── notification.service.ts     ← ✅ ADDED THIS SESSION
├── report.service.ts           ← ✅ ADDED THIS SESSION
└── report-pdf.service.ts       ← ✅ ADDED THIS SESSION (jsPDF)
```

## All Models

```
core/models/
├── auth.model.ts
├── dashboard.model.ts          ← needs riskMatrix?: Record<string, any[]> added
├── asset.model.ts
├── vulnerability.model.ts
├── threat.model.ts
├── risk-scenario.model.ts
├── risk-register.model.ts
├── assessment.model.ts         ← includes Organisation, AppUser
├── treatment-plan.model.ts
├── control.model.ts            ← includes ControlCategory, ControlType
├── kri.model.ts                ← includes KriCategory, KriSummary
├── governance.model.ts
├── compliance.model.ts
├── audit.model.ts
├── notification.model.ts       ← ✅ ADDED THIS SESSION
└── report.model.ts             ← ✅ ADDED THIS SESSION
```