import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./components/auth.module').then(m => m.AuthModule)
  },
  {
    path: 'forbidden',
    loadChildren: () =>
      import('./components/forbidden/forbidden.module').then(m => m.ForbiddenModule)
  },
  // ── any logged-in user ────────────────────────────────────────────────
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadChildren: () => import('./components/dashboard/dashboard.module').then(m => m.DashboardModule)
  },
  {
    path: 'assets',
    canActivate: [authGuard],
    loadChildren: () => import('./components/assets/assets.module').then(m => m.AssetsModule)
  },
  {
    path: 'threats',
    canActivate: [authGuard],
    loadChildren: () => import('./components/threats/threats.module').then(m => m.ThreatsModule)
  },
  {
    path: 'governance',
    canActivate: [authGuard],
    loadChildren: () => import('./components/governance/governance.module').then(m => m.GovernanceModule)
  },
  {
    path: 'notifications',
    canActivate: [authGuard],
    loadChildren: () => import('./components/notifications/notifications.module').then(m => m.NotificationsModule)
  },
  {
    path: 'change-password',
    loadChildren: () => import('./components/change-password/change-password.module').then(m => m.ChangePasswordModule)
  },
  // ── MANAGER, SUPER_ADMIN ──────────────────────────────────────────────
  {
    path: 'risk-scenarios',
    canActivate: [authGuard, roleGuard('MANAGER', 'SUPER_ADMIN')],
    loadChildren: () => import('./components/risk-scenarios/risk-scenarios.module').then(m => m.RiskScenariosModule)
  },
  {
    path: 'risk-register',
    canActivate: [authGuard, roleGuard('MANAGER', 'SUPER_ADMIN')],
    loadChildren: () => import('./components/risk-register/risk-register.module').then(m => m.RiskRegisterModule)
  },
  {
    path: 'assessments',
    canActivate: [authGuard, roleGuard('MANAGER', 'SUPER_ADMIN')],
    loadChildren: () => import('./components/assessments/assessments.module').then(m => m.AssessmentsModule)
  },
  {
    path: 'treatment-plans',
    canActivate: [authGuard, roleGuard('MANAGER', 'SUPER_ADMIN')],
    loadChildren: () => import('./components/treatment-plans/treatment-plans.module').then(m => m.TreatmentPlansModule)
  },
  {
    path: 'kri',
    canActivate: [authGuard, roleGuard('MANAGER', 'SUPER_ADMIN')],
    loadChildren: () => import('./components/kri/kri.module').then(m => m.KriModule)
  },
  {
    path: 'reports',
    canActivate: [authGuard, roleGuard('MANAGER', 'SUPER_ADMIN')],
    loadChildren: () => import('./components/reports/reports.module').then(m => m.ReportsModule)
  },
  {
    path: 'impact-evaluations',
    canActivate: [authGuard, roleGuard('MANAGER', 'SUPER_ADMIN')],
    loadChildren: () => import('./components/impact-evaluations/impact-evaluations.module').then(m => m.ImpactEvaluationsModule)
  },
  {
    path: 'priority-config',
    canActivate: [authGuard, roleGuard('MANAGER', 'SUPER_ADMIN')],
    loadChildren: () => import('./components/priority-config/priority-config.module').then(m => m.PriorityConfigModule)
  },
  // ── RSSI, SUPER_ADMIN ────────────────────────────────────────────────
  {
    path: 'vulnerabilities',
    canActivate: [authGuard, roleGuard('RSSI', 'SUPER_ADMIN')],
    loadChildren: () => import('./components/vulnerabilities/vulnerabilities.module').then(m => m.VulnerabilitiesModule)
  },
  {
    path: 'controls',
    canActivate: [authGuard, roleGuard('RSSI', 'SUPER_ADMIN')],
    loadChildren: () => import('./components/controls/controls.module').then(m => m.ControlsModule)
  },
  {
    path: 'compliance',
    canActivate: [authGuard, roleGuard('RSSI', 'SUPER_ADMIN')],
    loadChildren: () => import('./components/compliance/compliance.module').then(m => m.ComplianceModule)
  },
  {
    path: 'threat-watch',
    canActivate: [authGuard, roleGuard('RSSI', 'SUPER_ADMIN')],
    loadChildren: () => import('./components/threat-watch/threat-watch.module').then(m => m.ThreatWatchModule)
  },
  // ── AUDITEUR, SUPER_ADMIN ─────────────────────────────────────────────
  {
    path: 'audit',
    canActivate: [authGuard, roleGuard('AUDITEUR', 'SUPER_ADMIN')],
    loadChildren: () => import('./components/audit/audit.module').then(m => m.AuditModule)
  },
  // ── ADMIN, SUPER_ADMIN ────────────────────────────────────────────────
  {
    path: 'user-management',
    canActivate: [authGuard, roleGuard('ADMIN', 'SUPER_ADMIN')],
    loadChildren: () => import('./components/user-management/user-management.module').then(m => m.UserManagementModule)
  },
  // ── SUPER_ADMIN only ──────────────────────────────────────────────────
  {
    path: 'scanners',
    canActivate: [authGuard, roleGuard('SUPER_ADMIN')],
    loadChildren: () => import('./components/scanners/scanners.module').then(m => m.ScannersModule)
  },
  {
    path: 'archive-rules',
    canActivate: [authGuard, roleGuard('SUPER_ADMIN')],
    loadChildren: () => import('./components/archive-rules/archive-rules.module').then(m => m.ArchiveRulesModule)
  },
  { path: '**', redirectTo: 'login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
