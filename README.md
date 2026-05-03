# GRC Cyber Platform

A full-featured **Governance, Risk & Compliance (GRC)** web application built with Angular 18 and Spring Boot. Designed for enterprise cybersecurity teams to manage assets, risks, vulnerabilities, controls, audits, and compliance in one unified platform.

---

## Features

### Risk Management
- **Assets** — full lifecycle tracking (Acquisition → Active → Maintenance → Retired → Decommissioned), incident history, expiry alerts
- **Vulnerabilities** — CRUD with SCAN / MANUAL / CVE source badges, criticality levels, archived toggle
- **Threats** — motivation/objectives tracking, linked assets & vulnerabilities, review scheduling
- **Risk Scenarios** — priority scoring (0–100), 4-level priority badge, snapshot history, incident tab
- **Risk Register** — heatmap 5×5, summary tabs, full register view
- **Assessments** — full lifecycle with org/user selectors
- **Treatment Plans** — CRUD + full action lifecycle

### Security & Compliance
- **Controls** — implement / review / retire / validate workflow, CSV export, owner & scope assignment
- **Compliance** — frameworks, requirements, evaluations, items, action plans
- **KRI (Key Risk Indicators)** — threshold monitoring, breach/warning alerts, history
- **Audit** — campaigns, checklists, findings, recommendations

### Platform
- **Dashboard** — Chart.js KPIs, 4×4 risk matrix, GRC health radar, multi-domain snapshot
- **Governance** — policies, document upload, responsibilities
- **Reports** — 6 report types generated client-side as PDF (jsPDF)
- **Notifications** — real-time bell badge, mark read/all, 60-second polling
- **Threat Watch** — RSS / CERT-FR / CERT-ENISA / MITRE / Sector feed monitoring
- **Scanners** — Nessus / Qualys / OpenVAS integration with sync logs
- **Priority Config** — configurable scoring rules with activation history
- **Archive Rules** — automated archiving per entity type
- **Impact Evaluations** — computed scores, manual override, history
- **User Management** — CRUD, role assignment, MFA toggle, status toggle
- **i18n** — English / French / Arabic (RTL)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Angular 18 · NgModule · Bootstrap 5 · Bootstrap Icons · Tailwind CSS |
| Charts | Chart.js (globally registered, dark theme) |
| i18n | ngx-translate (EN / FR / AR) |
| PDF | jsPDF (client-side generation) |
| State | NgRx Store |
| Backend | Spring Boot 4 · REST API · JWT Auth |
| Database | PostgreSQL 17 |
| Container | Docker (nginx unprivileged, non-root UID 101) |
| CI/CD | GitHub Actions — build · lint · docker · npm audit |

---

## Architecture

```
src/app/
├── components/          # 25+ feature modules (lazy-loaded)
├── core/
│   ├── guards/          # authGuard (function-based) + roleGuard (factory)
│   ├── interceptors/    # JWT interceptor — attaches token, handles 401/403
│   ├── models/          # TypeScript interfaces for every entity
│   └── services/        # HTTP services per domain
└── store/               # NgRx
```

- **Auth:** JWT, auto-redirect on expiry
- **Guards:** `canActivate: [authGuard, roleGuard('MANAGER', 'SUPER_ADMIN')]`
- **Routing:** all feature modules lazy-loaded via `loadChildren`
- **Design:** dark cyber glassmorphism (`#0f1419` background, `#009688` accent)

### Roles
`SUPER_ADMIN` · `ADMIN` · `MANAGER` · `RSSI` · `AUDITEUR` · `USER`

---

## DevSecOps

### CI/CD Pipeline (`.github/workflows/ci.yml`)

| Job | What it does |
|---|---|
| `build` | `ng build --configuration production` |
| `docker` | `docker build -t grccyber:ci .` |
| `lint` | `ng lint` (angular-eslint v18) |
| `audit` | `npm audit --audit-level=critical` |

### Docker
- Two-stage build: `node:20-alpine3.21` → `nginxinc/nginx-unprivileged:1.27-alpine3.21`
- Runs as **non-root (UID 101)** on port 8080
- Security headers: `X-Frame-Options`, `X-Content-Type-Options`, `CSP`, `Referrer-Policy`, `Permissions-Policy`
- gzip enabled, `server_tokens off`

---

## Getting Started

### Prerequisites
- Node.js 20+
- Angular CLI 18
- Java 21 + Spring Boot backend on `http://localhost:8080`
- PostgreSQL 17

### Run locally

```bash
npm install
ng serve
# → http://localhost:4200
```

### Build for production

```bash
ng build --configuration production
```

### Docker

```bash
docker build -t grccyber .
docker run -p 8080:8080 grccyber
```

---

## Environment

| File | Used when |
|---|---|
| `src/environments/environment.ts` | `ng serve` |
| `src/environments/environment.prod.ts` | `ng build --configuration production` |

Update `apiUrl` in `environment.prod.ts` with your backend URL before deploying.

---

## License

This project is for portfolio and demonstration purposes.
