import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./components/auth.module').then(m => m.AuthModule)
  },
  {
  path: 'dashboard',
  loadChildren: () => import('./components/dashboard/dashboard.module').then(m => m.DashboardModule),
  canActivate: [authGuard]  
},
{
  path: 'assets',
  loadChildren: () =>
    import('./components/assets/assets.module').then(m => m.AssetsModule),
  canActivate: [authGuard]
},
{
  path: 'vulnerabilities',
  loadChildren: () =>
    import('./components/vulnerabilities/vulnerabilities.module')
      .then(m => m.VulnerabilitiesModule),
  canActivate: [authGuard]
},
{
  path: 'threats',
  loadChildren: () =>
    import('./components/threats/threats.module').then(m => m.ThreatsModule),
  canActivate: [authGuard]
},
{
  path: 'risk-scenarios',
  loadChildren: () =>
    import('./components/risk-scenarios/risk-scenarios.module')
      .then(m => m.RiskScenariosModule),
  canActivate: [authGuard]
},
{
  path: 'risk-register',
  loadChildren: () =>
    import('./components/risk-register/risk-register.module')
      .then(m => m.RiskRegisterModule),
  canActivate: [authGuard]
},
{
  path: 'assessments',
  loadChildren: () =>
    import('./components/assessments/assessments.module')
      .then(m => m.AssessmentsModule),
  canActivate: [authGuard]
},
{
  path: 'treatment-plans',
  loadChildren: () =>
    import('./components/treatment-plans/treatment-plans.module')
      .then(m => m.TreatmentPlansModule),
  canActivate: [authGuard]
},
{
  path: 'controls',
  loadChildren: () =>
    import('./components/controls/controls.module')
      .then(m => m.ControlsModule),
  canActivate: [authGuard]
},
{
  path: 'kri',
  loadChildren: () =>
    import('./components/kri/kri.module').then(m => m.KriModule),
  canActivate: [authGuard]
},
{
  path: 'governance',
  loadChildren: () =>
    import('./components/governance/governance.module')
      .then(m => m.GovernanceModule),
  canActivate: [authGuard]
},
{
  path: 'compliance',
  loadChildren: () =>
    import('./components/compliance/compliance.module')
      .then(m => m.ComplianceModule),
  canActivate: [authGuard]
},
{
  path: 'audit',
  loadChildren: () =>
    import('./components/audit/audit.module').then(m => m.AuditModule),
  canActivate: [authGuard]
},
{
  path: 'notifications',
  canActivate: [authGuard],
  loadChildren: () =>
    import('./components/notifications/notifications.module')
      .then(m => m.NotificationsModule)
},
{
  path: 'reports',
  canActivate: [authGuard],
  loadChildren: () =>
    import('./components/reports/reports.module')
      .then(m => m.ReportsModule)
},
  {
    path: 'scanners',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./components/scanners/scanners.module').then(m => m.ScannersModule)
  },
  {
    path: 'threat-watch',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./components/threat-watch/threat-watch.module').then(m => m.ThreatWatchModule)
  },
  {
    path: 'priority-config',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./components/priority-config/priority-config.module').then(m => m.PriorityConfigModule)
  },
  {
    path: 'archive-rules',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./components/archive-rules/archive-rules.module').then(m => m.ArchiveRulesModule)
  },
  {
    path: 'impact-evaluations',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./components/impact-evaluations/impact-evaluations.module').then(m => m.ImpactEvaluationsModule)
  },
  {
    path: 'change-password',
    loadChildren: () =>
      import('./components/change-password/change-password.module').then(m => m.ChangePasswordModule)
  },
  {
    path: 'user-management',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./components/user-management/user-management.module').then(m => m.UserManagementModule)
  },
  { path: '**', redirectTo: 'login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
