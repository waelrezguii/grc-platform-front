# Dashboard — Fixes Applied This Session

## Problems Fixed

### 1. Charts were grey / colorless
**Cause:** `getCategoryColor()` and `getStatusColor()` had correct string-keyed maps, but `borderColor: '#ffffff'` with `borderWidth: 1` was overpowering thin slices. Also the `borderColor` value should be the dark background, not white.

**Fix:** Changed `borderColor` to `'rgba(15,20,30,0.8)'` (dark background color) so slice borders disappear visually, and verified color map keys match backend enum values exactly.

### 2. Treatment strategy chart was blank
**Cause:** Used `type: 'line'` — a line chart with only 1 data point draws nothing visible.

**Fix:** Changed to `type: 'bar'`. More appropriate for strategy comparison anyway.

### 3. Table badges showed wrong colors / empty cells
**Cause:** `getRiskLevelColor(asset.riskLevel)` used a switch on numeric level but backend returns strings (`"HIGH"`, `"CRITICAL"`).

**Fix:** All color helpers now use `Record<string, string>` maps with string keys. `asset.riskLevel` is always a string.

### 4. Dashboard lagged severely, CTRL+R unresponsive
**Cause:** `matrixRows()` was a **method called inside `*ngFor`**. Angular change detection runs every template expression on every tick (mouse moves, HTTP events, etc.). `matrixRows()` rebuilt 16 objects with array allocations every tick → hundreds of allocations per second → memory pressure → lag.

**Fix:** `matrixRows` is now a **pre-computed `MatrixRow[]` property** set exactly once in `buildMatrix()` after data loads. Template uses `*ngFor="let row of matrixRows"` (property access, not method call). Each cell also pre-computes `bg`, `border`, `scoreColor` at build time.

**Golden rule:** Never call methods in Angular templates that return new objects/arrays. Always pre-compute into properties.

### 5. NG8107 warning (`?.` on non-nullable)
**Cause:** `riskSummary.topRiskyAssets?.length` inside `*ngIf="riskSummary"` — Angular's type narrowing knew `riskSummary` was non-null but the `?.` suggested it might be.

**Fix:** Wrapped content in `<ng-container *ngIf="riskSummary && !loading">` and used `riskSummary.topRiskyAssets?.length` (the array itself can be null/undefined, so `?.` on the array is fine).

## Risk Matrix Added

The dashboard now includes a full 4×4 risk heat map in Row 3 (full width card).

**Data source:** `(riskSummary as any).riskMatrix` — a `Record<string, any[]>` where keys are `"1x1"` through `"4x4"`.

**IMPORTANT:** The `RiskSummary` model may need updating:
```typescript
// core/models/dashboard.model.ts — add this field if missing:
export interface RiskSummary {
  // ... existing fields ...
  riskMatrix?: Record<string, any[]>;  // ADD THIS
}
```

The dashboard service endpoint (`GET /api/dashboard/summary` or similar) must return this field. If the backend doesn't include it yet, the matrix will render empty cells but won't error.

## Color Maps (dashboard.component.ts)

```typescript
riskLevelColors = {
  CRITICAL: '#ef4444',
  HIGH:     '#f97316',
  MEDIUM:   '#f59e0b',
  LOW:      '#22c55e',
  UNKNOWN:  '#64748b',
};

statusColorMap = {
  OPEN:        '#ef4444',
  VALIDATED:   '#009688',
  IN_PROGRESS: '#f59e0b',
  MITIGATED:   '#22c55e',
  ACCEPTED:    '#3b82f6',
  CLOSED:      '#64748b',
  TRANSFERRED: '#8b5cf6',
};

strategyColorMap = {
  REDUCE:   '#009688',
  ACCEPT:   '#3b82f6',
  TRANSFER: '#8b5cf6',
  AVOID:    '#ef4444',
  MITIGATE: '#22c55e',
};
```

Add/adjust keys to match whatever your backend returns.