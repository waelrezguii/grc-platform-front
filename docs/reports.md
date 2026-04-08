# Reports Module

## How It Works

1. `POST /api/reports/generate` → backend builds JSON payload, stores in DB, status = `READY`
2. Payload is **structured JSON data** (NOT a PDF file URL)
3. Frontend reads payload → `ReportPdfService` generates PDF in-browser via **jsPDF**
4. PDF auto-downloads when user clicks "Download PDF"

**There is no server-side PDF.** The backend never generates a file. All PDF rendering happens client-side.

## Endpoints

| Method | URL | Description |
|---|---|---|
| GET | `/api/reports` | Paginated. Params: `type`, `status`, `assessmentId`, `organisationId`, `page`, `size`, `sortBy`, `sortDir` |
| GET | `/api/reports/{id}` | Single report |
| POST | `/api/reports/generate` | Generate new report |
| POST | `/api/reports/{id}/regenerate` | Regenerate existing |
| DELETE | `/api/reports/{id}` | Soft delete |

## Request Body (generate)

```typescript
interface ReportRequestDTO {
  type: ReportType;           // required
  assessmentId?: string;      // scopes to one assessment
  organisationId?: string;    // scopes to one org
  title?: string;             // auto-generated if omitted
}
```

## Report Types & Payload Shapes

### RISK_MATRIX
```json
{
  "matrix": { "1x1": [...], "1x2": [...], ... "4x4": [...] },
  "scenarios": [{ "id", "name", "likelihood", "impact", "rawRiskScore", "residualRiskScore", "riskLevel" }],
  "totalScenarios": 1,
  "criticalCount": 1, "highCount": 0, "mediumCount": 0, "lowCount": 0
}
```

### ASSESSMENT_SUMMARY
```json
{
  "assessmentId", "title", "status", "startDate", "endDate",
  "overallRiskScore", "overallResidualScore", "treatmentStrategy",
  "approvedBy", "approvedAt",
  "scenarios": [{ "scenarioId", "name", "likelihood", "impact", "rawRiskScore",
    "residualRiskScore", "status", "treatmentStrategy", "treatmentNotes",
    "assetName", "threatName" }],
  "scenarioCount": 1
}
```

### TREATMENT_STATUS
```json
{
  "totalPlans": 5,
  "byStatus": { "DRAFT": 1, "APPROVED": 2, "IN_PROGRESS": 1, "COMPLETED": 1, "CANCELLED": 0 },
  "averageProgressPct": 45,
  "plans": [{ "id", "title", "status", "progressPct", "dueDate",
    "treatmentStrategy", "estimatedBudget", "actualCost",
    "totalActions": 3, "completedActions": 2 }]
}
```

### CONTROL_EFFECTIVENESS
```json
{
  "totalControls": 10,
  "byStatus": { "PLANNED", "IMPLEMENTED", "UNDER_REVIEW", "INEFFECTIVE", "RETIRED" },
  "byEffectiveness": { "FULLY_EFFECTIVE", "LARGELY_EFFECTIVE", "PARTIAL", "INEFFECTIVE", "NOT_REVIEWED" },
  "byCategory": { "CategoryName": count },
  "controls": [{ "id", "isoReference", "title", "category", "type",
    "status", "effectiveness", "lastReviewDate", "nextReviewDate" }]
}
```

### VULNERABILITY_SUMMARY
```json
{
  "totalVulnerabilities": 8,
  "byCriticality": { "CRITICAL", "HIGH", "MEDIUM", "LOW" },
  "byStatus": { "OPEN", "IN_PROGRESS", "RESOLVED", "ACCEPTED", "FALSE_POSITIVE" },
  "openCritical": 2,
  "vulnerabilities": [{ "id", "title", "criticality", "status", "source",
    "cvssScore", "cveId", "assetId", "detectedAt" }]
}
```

### EXECUTIVE_SUMMARY
```json
{
  "kpis": {
    "totalAssets", "totalVulnerabilities", "openVulnerabilities", "criticalVulnerabilities",
    "totalScenarios", "averageRawRiskScore", "averageResidualRiskScore", "totalTreatmentPlans"
  },
  "treatmentPlans": { "completed", "inProgress", "total" },
  "controls": { "total", "implemented", "ineffective" },
  "topRisks": [{ "id", "name", "rawRiskScore", "residualRiskScore", "riskLevel" }]
}
```

## Files

```
src/app/components/reports/
├── reports.module.ts           NgModule with FormsModule + ReactiveFormsModule
├── reports.component.ts        List + generate + delete + polling
├── reports.component.html      Card grid UI
└── reports.component.scss      Fully self-contained BEM SCSS

src/app/core/models/report.model.ts
src/app/core/services/report.service.ts
src/app/core/services/report-pdf.service.ts   ← jsPDF PDF generator
```

## Route

```typescript
{
  path: 'reports',
  canActivate: [authGuard],
  loadChildren: () =>
    import('./components/reports/reports.module').then(m => m.ReportsModule)
}
```

## Navbar Link (app.component.html)

```html
<a class="nav-link ms-2" routerLink="/reports" routerLinkActive="active">
  <i class="bi bi-file-earmark-bar-graph me-1"></i>
  <span>Reports</span>
</a>
```

## jsPDF Setup

```bash
npm install jspdf
```

`angular.json` → `projects.grccyber.architect.build.options.scripts`:
```json
["node_modules/jspdf/dist/jspdf.umd.min.js"]
```

## PDF Contents Per Type

| Type | PDF Contains |
|---|---|
| RISK_MATRIX | Dark cover + 4 KPI chips + 4×4 heat map grid (color-coded) + scenarios table |
| ASSESSMENT_SUMMARY | Dark cover + info card + 3 KPIs + scenarios table |
| TREATMENT_STATUS | Dark cover + 5 status KPIs + avg progress bar + plans table |
| CONTROL_EFFECTIVENESS | Dark cover + 5 status KPIs + effectiveness horizontal bars + controls table |
| VULNERABILITY_SUMMARY | Dark cover + 4 KPIs + status bars + vulnerabilities table with criticality badges |
| EXECUTIVE_SUMMARY | Dark cover + 8 KPI cards (2 rows) + treatment bars + controls summary + top 5 risks |

## Status Lifecycle

```
GENERATING → READY   (success)
GENERATING → FAILED  (error — errorMessage field populated)
READY      → GENERATING  (on regenerate)
```

Auto-polling: component polls `GET /api/reports/{id}` every 4 seconds for any `GENERATING` report. Stops when all resolve.

## UI Features

- Card grid (auto-fill, min 300px)
- Per-type colored top accent bar + icon bubble
- Status badge with pulsing dot on GENERATING
- Blur overlay on GENERATING cards
- Generate modal with type hint description
- Detail modal with full payload JSON viewer
- Delete confirm modal
- Filters: type + status dropdowns