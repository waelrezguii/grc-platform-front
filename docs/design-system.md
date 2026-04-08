# Design System & CSS Patterns

## Theme

Dark cyber glassmorphism. Every component uses this palette:

```scss
// Core
$c-bg:      #0f1419;          // page background
$c-bg2:     #1a2332;          // secondary background
$c-surface: rgba(255,255,255,0.035);  // card background
$c-border:  rgba(0,150,136,0.18);     // card border (green-tinted)
$c-text:    #e2e8f0;          // primary text
$c-muted:   #94a3b8;          // secondary text
$c-dim:     #64748b;          // tertiary text
$c-dimmer:  #475569;          // very dim text

// Brand green
$c-green:   #009688;          // --cyber-green-primary
$c-green-l: #26b9a9;          // lighter green for text on dark

// Semantic
$c-red:     #ef4444;   // critical / danger
$c-orange:  #f97316;   // high
$c-amber:   #f59e0b;   // medium / warning
$c-green2:  #22c55e;   // low / success
$c-blue:    #3b82f6;   // info / assessment
$c-purple:  #8b5cf6;   // audit
$c-cyan:    #06b6d4;   // compliance
$c-teal:    #10b981;   // governance
```

## Global Classes (styles.scss)

These exist globally and can be used anywhere:

```scss
.dashboard-card      // glassmorphism card — BUT don't rely on it for self-contained components
.kpi-card            // KPI card with icon + value + label
.kpi-icon            // icon box inside kpi-card
.kpi-value           // large number
.kpi-label           // small label text
.risk-badge          // inline risk level badge
.badge-critical/high/medium/low/default
.status-badge        // inline status badge
.badge-open/progress/resolved/accepted/active/maintenance/retired/default
.page-header         // page title area
.btn-outline-warning/danger/success/info  // custom outline button variants
.btn-sm
```

## Self-Contained Component SCSS Pattern

Every new component should be **fully self-contained** — do NOT rely on `.dashboard-card` for border/background in components that have complex layouts.

```scss
// ✅ Correct — self-contained
.my-card {
  background: rgba(255,255,255,0.035);
  border: 1px solid rgba(0,150,136,0.18);
  border-radius: 14px;
  backdrop-filter: blur(12px);
}

// ❌ Wrong — relying on global class that may not apply correctly
<div class="dashboard-card my-card">
```

## Color Variant Pattern (BEM modifiers)

**NEVER** use `[style.background]="hexColor + '22'"` — 8-digit hex is not supported in all Chromium builds.

```scss
// ✅ Correct — SCSS BEM modifier
.notif-icon {
  background: rgba(#009688, 0.12);
  i { color: #009688; }

  &--vuln-high { background: rgba(#ef4444, 0.13); i { color: #ef4444; } }
  &--audit     { background: rgba(#8b5cf6, 0.13); i { color: #8b5cf6; } }
}

// ❌ Wrong — dynamic hex+opacity string binding
[style.background]="getIconColor(type) + '22'"
```

## Angular Template Performance Rules

```
// ❌ NEVER — method call in *ngFor causes re-execution every change detection tick
*ngFor="let row of buildRows()"

// ✅ CORRECT — property access is zero-cost
*ngFor="let row of rows"   // where rows is set once in ngOnInit or after data loads

// ❌ NEVER — method returning new objects in template expressions
[style.background]="getCellBg(score)"   // new string every tick

// ✅ CORRECT — pre-computed in TS
// store cellBg on each object at build time, bind to cell.bg
[style.background]="cell.bg"
```

## Modal Pattern

```html
<!-- Backdrop -->
<div class="my-backdrop" *ngIf="showModal" (click)="close()"></div>

<!-- Modal box -->
<div class="my-modal" *ngIf="showModal">
  <div class="my-modal__box" (click)="$event.stopPropagation()">
    ...
  </div>
</div>
```

```scss
.my-backdrop {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.72);
  backdrop-filter: blur(6px);
  z-index: 1050;
}
.my-modal {
  position: fixed; inset: 0;
  display: flex; align-items: center; justify-content: center;
  z-index: 1055; padding: 1rem;
  &__box {
    background: #111c2d;
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 16px;
    box-shadow: 0 24px 80px rgba(0,0,0,0.6);
    width: 100%; max-width: 480px;
    animation: modalPop 0.22s ease;
  }
}
@keyframes modalPop {
  from { opacity: 0; transform: scale(0.95) translateY(8px); }
  to   { opacity: 1; transform: scale(1) translateY(0); }
}
```

## Custom Spinner (don't use Bootstrap spinner — needs Bootstrap CSS to work)

```scss
.my-spinner {
  width: 28px; height: 28px;
  border: 3px solid rgba(#009688, 0.2);
  border-top-color: #009688;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
```

## Select Styling

```scss
.my-select {
  appearance: none;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 8px;
  color: #94a3b8;
  font-size: 0.85rem;
  padding: 0.4rem 2rem 0.4rem 0.75rem;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='%2394a3b8' d='M7.247 11.14L2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.6rem center;
  background-size: 10px;
  option { background: #1a2332; }
}
```

## Chart.js Dark Theme Defaults

```typescript
// Always use these tooltip settings
const tooltipDefaults = {
  backgroundColor: 'rgba(15,20,30,0.95)',
  titleColor: '#e2e8f0',
  bodyColor: '#94a3b8',
  borderColor: 'rgba(0,150,136,0.4)',
  borderWidth: 1,
  padding: 12,
};

// Always use dark border between slices
borderColor: 'rgba(15,20,30,0.8)'  // NOT '#ffffff'
borderWidth: 2

// Axis ticks
ticks: { color: '#94a3b8' }
grid: { color: 'rgba(0,150,136,0.08)' }
```