import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { DashboardService } from '../../core/services/dashboard.service';
import { RiskRegisterService } from '../../core/services/risk-register.service';
import { AssetService } from '../../core/services/asset.service';
import { VulnerabilityService } from '../../core/services/vulnerability.service';
import { ThreatService } from '../../core/services/threat.service';
import { RiskScenarioService } from '../../core/services/risk-scenario.service';
import { ControlService } from '../../core/services/control.service';
import { GovernanceService } from '../../core/services/governance.service';
import { ComplianceService } from '../../core/services/compliance.service';
import { AuditService } from '../../core/services/audit.service';
import { KriService } from '../../core/services/kri.service';
import { RiskSummary, HeatmapCell } from '../../core/models/dashboard.model';
import { Asset } from '../../core/models/asset.model';
import { Vulnerability } from '../../core/models/vulnerability.model';
import { Threat } from '../../core/models/threat.model';
import { RiskScenario } from '../../core/models/risk-scenario.model';
import { RiskRegisterEntry } from '../../core/models/risk-register.model';
import { Control } from '../../core/models/control.model';
import { GovernancePolicy, GovernanceDocument, GovernanceResponsibility } from '../../core/models/governance.model';
import { ComplianceFramework, ComplianceEvaluation, ComplianceActionPlan } from '../../core/models/compliance.model';
import { AuditCampaign, AuditFinding, AuditRecommendation } from '../../core/models/audit.model';
import { Kri, KriSummary } from '../../core/models/kri.model';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

// Pre-computed matrix row type — built once, never recalculated
interface MatrixRow {
  likelihood: number;
  cells: { key: string; score: number; names: string[]; bg: string; border: string; scoreColor: string }[];
}

export type DashboardView =
  | 'risks'
  | 'assets'
  | 'vulnerabilities'
  | 'threats'
  | 'controls'
  | 'governance'
  | 'compliance'
  | 'audit'
  | 'kpi';

export interface DashboardViewOption {
  value: DashboardView;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy, AfterViewInit {

  // ── Shared ────────────────────────────────────────────────────────────────
  readonly todayStr = new Date().toISOString().split('T')[0];

  // ── View selector ─────────────────────────────────────────────────────────
  selectedView: DashboardView = 'risks';

  readonly viewOptions: DashboardViewOption[] = [
    { value: 'risks',           label: 'Tableau de bord des Risques',         icon: 'bi-shield-exclamation' },
    { value: 'assets',          label: 'Tableau de bord des Actifs',          icon: 'bi-hdd-stack' },
    { value: 'vulnerabilities', label: 'Tableau de bord des Vulnérabilités',  icon: 'bi-bug' },
    { value: 'threats',         label: 'Tableau de bord des Menaces',         icon: 'bi-lightning' },
    { value: 'controls',        label: 'Tableau de bord des Contrôles',       icon: 'bi-toggles' },
    { value: 'governance',      label: 'Tableau de bord de Gouvernance',      icon: 'bi-building' },
    { value: 'compliance',      label: 'Tableau de bord de Conformité',       icon: 'bi-check2-all' },
    { value: 'audit',           label: 'Tableau de bord d\'Audit',            icon: 'bi-clipboard-check' },
    { value: 'kpi',             label: 'Tableau de bord centralisé des KPI',  icon: 'bi-speedometer2' },
  ];

  get currentViewLabel(): string {
    return this.viewOptions.find(v => v.value === this.selectedView)?.label ?? 'Tableau de bord';
  }

  // ── Risks dashboard state ─────────────────────────────────────────────────
  loading = false;
  riskSummary: RiskSummary | null = null;
  error = '';

  categoryChart: Chart | null = null;
  statusChart: Chart | null = null;
  trendChart: Chart | null = null;
  chartsInitialized = false;

  matrixRows: MatrixRow[] = [];
  private heatmapCells: HeatmapCell[] = [];
  private scenarioNameMap: Record<string, string> = {};

  // ── Risks extra state (enriched with scenarios + register) ────────────────
  scenarioList: RiskScenario[] = [];
  registerEntries: RiskRegisterEntry[] = [];
  riskOverdueCount = 0;
  priorityCriticalCount = 0;
  priorityHighCount = 0;
  priorityMediumCount = 0;
  priorityLowCount = 0;
  topCriticalEntries: RiskRegisterEntry[] = [];

  rawVsResidualChart: Chart | null = null;
  priorityChart: Chart | null = null;

  // Pre-computed
  riskLevelOrder = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
  rawVsResidualLabels = ['Critique', 'Élevé', 'Moyen', 'Faible'];
  rawVsResidualRaw: number[] = [];
  rawVsResidualResidual: number[] = [];

  priorityData: number[] = [];
  priorityColors = ['#ef4444', '#f97316', '#f59e0b', '#22c55e'];
  priorityDisplayLabels = ['Critique', 'Élevé', 'Moyen', 'Faible'];
  get hasPriorityData(): boolean { return this.priorityData.some(v => v > 0); }

  // ── Assets dashboard state ────────────────────────────────────────────────
  assetsLoading = false;
  assetsError = '';
  assetsLoaded = false;

  assetList: Asset[] = [];
  assetTotalCount = 0;
  assetActiveCount = 0;
  assetMaintenanceCount = 0;
  assetAcquisitionCount = 0;
  assetRetiredCount = 0;
  assetDecommissionedCount = 0;
  expiringAssets: Asset[] = [];
  overdueAssets: Asset[] = [];

  assetLifecycleChart: Chart | null = null;

  // Pre-computed lifecycle chart data (set once)
  assetLifecycleLabels: string[] = [];
  assetLifecycleData: number[] = [];
  assetLifecycleColors: string[] = [];

  // ── Vulnerabilities dashboard state ───────────────────────────────────────
  vulnLoading = false;
  vulnError = '';
  vulnLoaded = false;

  vulnList: Vulnerability[] = [];
  vulnTotalCount = 0;
  vulnCriticalCount = 0;
  vulnHighCount = 0;
  vulnMediumCount = 0;
  vulnLowCount = 0;
  vulnOpenCount = 0;
  vulnInTreatmentCount = 0;
  vulnResolvedCount = 0;
  vulnAcceptedCount = 0;
  vulnScanCount = 0;
  vulnManualCount = 0;
  vulnCveCount = 0;
  topCvssVulns: Vulnerability[] = [];

  vulnCriticalityChart: Chart | null = null;
  vulnStatusChart: Chart | null = null;

  // Pre-computed chart data
  vulnCriticalityLabels: string[] = [];
  vulnCriticalityData: number[] = [];
  vulnCriticalityColors: string[] = [];
  vulnStatusLabels: string[] = [];
  vulnStatusData: number[] = [];
  vulnStatusColors: string[] = [];

  // ── Threats dashboard state ───────────────────────────────────────────────
  threatLoading = false;
  threatError = '';
  threatLoaded = false;

  threatList: Threat[] = [];
  threatTotalCount = 0;
  threatCriticalCount = 0;
  threatHighCount = 0;
  threatMediumCount = 0;
  threatLowCount = 0;
  threatValidatedCount = 0;
  threatDraftCount = 0;
  threatOverdueReviewCount = 0;

  // Origin counts
  threatInternalCount = 0;
  threatExternalCount = 0;
  threatBothCount = 0;

  // Frequency counts
  threatFrequencyCounts: { label: string; value: number; color: string }[] = [];

  // Overdue review list (validated + nextReviewDue < today)
  threatOverdueList: Threat[] = [];

  // Top threats by severity (CRITICAL first)
  topThreats: Threat[] = [];

  threatSeverityChart: Chart | null = null;
  threatTypeChart: Chart | null = null;

  // Pre-computed chart data
  threatSeverityLabels: string[] = [];
  threatSeverityData: number[] = [];
  threatSeverityColors: string[] = [];
  threatTypeLabels: string[] = [];
  threatTypeData: number[] = [];
  threatTypeColors: string[] = [];

  // ── Governance dashboard state ────────────────────────────────────────────
  govLoading = false;
  govError = '';
  govLoaded = false;

  govPolicies: GovernancePolicy[] = [];
  govDocuments: GovernanceDocument[] = [];
  govResponsibilities: GovernanceResponsibility[] = [];

  govPolicyTotal = 0;
  govDocTotal = 0;
  govRespTotal = 0;

  govPolicyDraftCount = 0;
  govPolicyUnderReviewCount = 0;
  govPolicyApprovedCount = 0;
  govPolicyDeprecatedCount = 0;

  govDocDraftCount = 0;
  govDocPublishedCount = 0;
  govDocArchivedCount = 0;
  govDocObsoleteCount = 0;

  govRespActiveCount = 0;
  govRespCompletedCount = 0;

  recentPolicies: GovernancePolicy[] = [];
  recentDocuments: GovernanceDocument[] = [];

  govPolicyStatusChart: Chart | null = null;
  govDocStatusChart: Chart | null = null;

  // Pre-computed chart data
  govPolicyStatusLabels: string[] = [];
  govPolicyStatusData: number[] = [];
  govPolicyStatusColors: string[] = [];
  govDocStatusLabels: string[] = [];
  govDocStatusData: number[] = [];
  govDocStatusColors: string[] = [];

  readonly policyStatusColorMap: Record<string, string> = {
    DRAFT:        '#64748b',
    UNDER_REVIEW: '#f59e0b',
    APPROVED:     '#009688',
    DEPRECATED:   '#ef4444',
  };
  readonly policyStatusLabelMap: Record<string, string> = {
    DRAFT:        'Brouillon',
    UNDER_REVIEW: 'En révision',
    APPROVED:     'Approuvée',
    DEPRECATED:   'Dépréciée',
  };
  readonly docStatusColorMap: Record<string, string> = {
    DRAFT:     '#64748b',
    PUBLISHED: '#009688',
    ARCHIVED:  '#3b82f6',
    OBSOLETE:  '#ef4444',
  };
  readonly docStatusLabelMap: Record<string, string> = {
    DRAFT:     'Brouillon',
    PUBLISHED: 'Publié',
    ARCHIVED:  'Archivé',
    OBSOLETE:  'Obsolète',
  };

  // ── Compliance dashboard state ────────────────────────────────────────────
  compLoading = false;
  compError = '';
  compLoaded = false;

  compFrameworks: ComplianceFramework[] = [];
  compEvaluations: ComplianceEvaluation[] = [];
  compActionPlans: ComplianceActionPlan[] = [];

  compFrameworkTotal = 0;
  compEvalTotal = 0;
  compActionTotal = 0;

  // Evaluation status counts
  compEvalPlannedCount = 0;
  compEvalInProgressCount = 0;
  compEvalCompletedCount = 0;
  compEvalCancelledCount = 0;

  // Action plan status counts
  compActionOpenCount = 0;
  compActionInProgressCount = 0;
  compActionCompletedCount = 0;
  compActionCancelledCount = 0;

  // Action plan priority counts
  compActionCriticalCount = 0;
  compActionHighCount = 0;
  compActionMediumCount = 0;
  compActionLowCount = 0;

  // Framework type counts
  compFrameworkByType: { label: string; value: number; color: string }[] = [];

  recentEvaluations: ComplianceEvaluation[] = [];
  urgentActionPlans: ComplianceActionPlan[] = [];

  compEvalStatusChart: Chart | null = null;
  compActionPriorityChart: Chart | null = null;

  // Pre-computed chart data
  compEvalStatusLabels: string[] = [];
  compEvalStatusData: number[] = [];
  compEvalStatusColors: string[] = [];
  compActionPriorityLabels: string[] = [];
  compActionPriorityData: number[] = [];
  compActionPriorityColors: string[] = [];

  readonly evalStatusColorMap: Record<string, string> = {
    PLANNED:     '#3b82f6',
    IN_PROGRESS: '#f59e0b',
    COMPLETED:   '#009688',
    CANCELLED:   '#64748b',
  };
  readonly evalStatusLabelMap: Record<string, string> = {
    PLANNED:     'Planifiée',
    IN_PROGRESS: 'En cours',
    COMPLETED:   'Terminée',
    CANCELLED:   'Annulée',
  };
  readonly actionStatusColorMap: Record<string, string> = {
    OPEN:        '#ef4444',
    IN_PROGRESS: '#f59e0b',
    COMPLETED:   '#009688',
    CANCELLED:   '#64748b',
  };
  readonly actionStatusLabelMap: Record<string, string> = {
    OPEN:        'Ouvert',
    IN_PROGRESS: 'En cours',
    COMPLETED:   'Terminé',
    CANCELLED:   'Annulé',
  };
  readonly actionPriorityColorMap: Record<string, string> = {
    CRITICAL: '#ef4444',
    HIGH:     '#f97316',
    MEDIUM:   '#f59e0b',
    LOW:      '#22c55e',
  };
  readonly actionPriorityLabelMap: Record<string, string> = {
    CRITICAL: 'Critique',
    HIGH:     'Élevée',
    MEDIUM:   'Moyenne',
    LOW:      'Faible',
  };
  readonly frameworkTypeColorMap: Record<string, string> = {
    INTERNATIONAL_STANDARD: '#009688',
    INDUSTRY_STANDARD:      '#3b82f6',
    REGULATION:             '#ef4444',
    INTERNAL_POLICY:        '#8b5cf6',
  };
  readonly frameworkTypeLabelMap: Record<string, string> = {
    INTERNATIONAL_STANDARD: 'Standard international',
    INDUSTRY_STANDARD:      'Standard sectoriel',
    REGULATION:             'Réglementation',
    INTERNAL_POLICY:        'Politique interne',
  };

  // ── Audit dashboard state ─────────────────────────────────────────────────
  auditLoading = false;
  auditError = '';
  auditLoaded = false;

  auditCampaigns: AuditCampaign[] = [];
  auditFindings: AuditFinding[] = [];
  auditRecommendations: AuditRecommendation[] = [];

  auditCampaignTotal = 0;
  auditFindingTotal = 0;
  auditRecoTotal = 0;

  // Campaign status counts
  auditCampaignPlannedCount = 0;
  auditCampaignInProgressCount = 0;
  auditCampaignUnderReviewCount = 0;
  auditCampaignCompletedCount = 0;
  auditCampaignCancelledCount = 0;

  // Finding severity counts
  auditFindingCriticalCount = 0;
  auditFindingMajorCount = 0;
  auditFindingMinorCount = 0;
  auditFindingInfoCount = 0;

  // Finding status counts
  auditFindingOpenCount = 0;
  auditFindingInProgressCount = 0;
  auditFindingResolvedCount = 0;
  auditFindingAcceptedCount = 0;

  // Recommendation status counts
  auditRecoOpenCount = 0;
  auditRecoInProgressCount = 0;
  auditRecoImplementedCount = 0;
  auditRecoCancelledCount = 0;

  recentCampaigns: AuditCampaign[] = [];
  openFindings: AuditFinding[] = [];
  urgentRecommendations: AuditRecommendation[] = [];

  auditFindingSeverityChart: Chart | null = null;
  auditCampaignStatusChart: Chart | null = null;

  auditFindingSeverityLabels: string[] = [];
  auditFindingSeverityData: number[] = [];
  auditFindingSeverityColors: string[] = [];
  auditCampaignStatusLabels: string[] = [];
  auditCampaignStatusData: number[] = [];
  auditCampaignStatusColors: string[] = [];

  readonly auditCampaignStatusColorMap: Record<string, string> = {
    PLANNED:      '#3b82f6',
    IN_PROGRESS:  '#f59e0b',
    UNDER_REVIEW: '#8b5cf6',
    COMPLETED:    '#009688',
    CANCELLED:    '#64748b',
  };
  readonly auditCampaignStatusLabelMap: Record<string, string> = {
    PLANNED:      'Planifiée',
    IN_PROGRESS:  'En cours',
    UNDER_REVIEW: 'En révision',
    COMPLETED:    'Terminée',
    CANCELLED:    'Annulée',
  };
  readonly auditFindingSeverityColorMap: Record<string, string> = {
    CRITICAL:      '#ef4444',
    MAJOR:         '#f97316',
    MINOR:         '#f59e0b',
    INFORMATIONAL: '#3b82f6',
  };
  readonly auditFindingSeverityLabelMap: Record<string, string> = {
    CRITICAL:      'Critique',
    MAJOR:         'Majeure',
    MINOR:         'Mineure',
    INFORMATIONAL: 'Informationnelle',
  };
  readonly auditFindingStatusColorMap: Record<string, string> = {
    OPEN:        '#ef4444',
    IN_PROGRESS: '#f59e0b',
    RESOLVED:    '#009688',
    ACCEPTED:    '#3b82f6',
  };
  readonly auditFindingStatusLabelMap: Record<string, string> = {
    OPEN:        'Ouvert',
    IN_PROGRESS: 'En cours',
    RESOLVED:    'Résolu',
    ACCEPTED:    'Accepté',
  };
  readonly auditRecoStatusColorMap: Record<string, string> = {
    OPEN:        '#ef4444',
    IN_PROGRESS: '#f59e0b',
    IMPLEMENTED: '#009688',
    CANCELLED:   '#64748b',
  };
  readonly auditRecoStatusLabelMap: Record<string, string> = {
    OPEN:        'Ouvert',
    IN_PROGRESS: 'En cours',
    IMPLEMENTED: 'Implémentée',
    CANCELLED:   'Annulée',
  };
  readonly auditFindingTypeColorMap: Record<string, string> = {
    OBSERVATION:  '#3b82f6',
    MINOR_NC:     '#f59e0b',
    MAJOR_NC:     '#f97316',
    CRITICAL_NC:  '#ef4444',
    OPPORTUNITY:  '#009688',
  };
  readonly auditFindingTypeLabelMap: Record<string, string> = {
    OBSERVATION:  'Observation',
    MINOR_NC:     'NC Mineure',
    MAJOR_NC:     'NC Majeure',
    CRITICAL_NC:  'NC Critique',
    OPPORTUNITY:  'Opportunité',
  };

  // ── KPI dashboard state ───────────────────────────────────────────────────
  kpiLoading = false;
  kpiError = '';
  kpiLoaded = false;

  // KRI data
  kriSummaryData: KriSummary | null = null;
  kriAllList: Kri[] = [];
  kriBreachedList: Kri[] = [];
  kriWarningList: Kri[] = [];
  kriTotal = 0;
  kriNormalCount = 0;
  kriWarningCount = 0;
  kriBreachCount = 0;

  // Cross-domain KPI values
  kpiTotalRisks = 0;
  kpiOpenRisks = 0;
  kpiTreatedRisks = 0;
  kpiTotalAssets = 0;
  kpiActiveAssets = 0;
  kpiTotalVulns = 0;
  kpiCriticalVulns = 0;
  kpiResolvedVulns = 0;
  kpiTotalControls = 0;
  kpiImplementedControls = 0;
  kpiTotalFindings = 0;
  kpiOpenFindings = 0;
  kpiResolvedFindings = 0;
  kpiTotalEvaluations = 0;
  kpiCompletedEvaluations = 0;
  kpiTotalPolicies = 0;
  kpiApprovedPolicies = 0;

  // Domain health scores (0–100), computed once
  domainHealthScores: { label: string; score: number; icon: string; color: string }[] = [];

  // Charts
  kriStatusChart: Chart | null = null;
  domainRadarChart: Chart | null = null;

  // Pre-computed KRI status chart data
  kriStatusLabels: string[] = [];
  kriStatusData: number[] = [];
  kriStatusColors: string[] = [];

  // Pre-computed radar chart data
  radarLabels: string[] = [];
  radarData: number[] = [];

  readonly kriStatusColorMap: Record<string, string> = {
    NORMAL:  '#009688',
    WARNING: '#f59e0b',
    BREACH:  '#ef4444',
  };
  readonly kriStatusLabelMap: Record<string, string> = {
    NORMAL:  'Normal',
    WARNING: 'Avertissement',
    BREACH:  'Dépassement',
  };

  // ── Controls dashboard state ──────────────────────────────────────────────
  controlLoading = false;
  controlError = '';
  controlLoaded = false;

  controlList: Control[] = [];
  controlTotalCount = 0;
  controlPlannedCount = 0;
  controlImplementedCount = 0;
  controlUnderReviewCount = 0;
  controlRetiredCount = 0;
  controlFullyEffectiveCount = 0;
  controlIneffectiveCount = 0;
  topControls: Control[] = [];

  controlStatusChart: Chart | null = null;
  controlEffectivenessChart: Chart | null = null;

  // Pre-computed chart data
  controlStatusLabels: string[] = [];
  controlStatusData: number[] = [];
  controlStatusColors: string[] = [];
  controlEffectivenessLabels: string[] = [];
  controlEffectivenessData: number[] = [];
  controlEffectivenessColors: string[] = [];

  // ── Color maps ────────────────────────────────────────────────────────────
  readonly riskLevelColors: Record<string, string> = {
    CRITICAL: '#ef4444',
    HIGH:     '#f97316',
    MEDIUM:   '#f59e0b',
    LOW:      '#22c55e',
    UNKNOWN:  '#64748b',
  };

  readonly statusColorMap: Record<string, string> = {
    OPEN:         '#ef4444',
    VALIDATED:    '#009688',
    IN_PROGRESS:  '#f59e0b',
    IN_TREATMENT: '#f59e0b',
    MITIGATED:    '#22c55e',
    RESOLVED:     '#22c55e',
    ACCEPTED:     '#3b82f6',
    CLOSED:       '#64748b',
    TRANSFERRED:  '#8b5cf6',
  };

  readonly vulnSourceColorMap: Record<string, string> = {
    SCAN:   '#3b82f6',
    MANUAL: '#8b5cf6',
    CVE:    '#f97316',
  };

  readonly vulnSourceLabelMap: Record<string, string> = {
    SCAN:   'Scanner',
    MANUAL: 'Manuel',
    CVE:    'CVE',
  };

  readonly vulnStatusLabelMap: Record<string, string> = {
    OPEN:         'Ouvert',
    IN_TREATMENT: 'En traitement',
    RESOLVED:     'Résolu',
    ACCEPTED:     'Accepté',
  };

  readonly threatTypeColorMap: Record<string, string> = {
    MALWARE:            '#ef4444',
    PHISHING:           '#f97316',
    DDOS:               '#3b82f6',
    INSIDER:            '#8b5cf6',
    PHYSICAL:           '#f59e0b',
    SOCIAL_ENGINEERING: '#06b6d4',
    OTHER:              '#64748b',
  };

  readonly threatTypeLabelMap: Record<string, string> = {
    MALWARE:            'Malware',
    PHISHING:           'Phishing',
    DDOS:               'DDoS',
    INSIDER:            'Insider',
    PHYSICAL:           'Physique',
    SOCIAL_ENGINEERING: 'Ingénierie sociale',
    OTHER:              'Autre',
  };

  readonly threatOriginColorMap: Record<string, string> = {
    INTERNAL: '#3b82f6',
    EXTERNAL: '#ef4444',
    BOTH:     '#8b5cf6',
  };

  readonly threatFrequencyColorMap: Record<string, string> = {
    RARE:          '#22c55e',
    UNLIKELY:      '#06b6d4',
    POSSIBLE:      '#f59e0b',
    PROBABLE:      '#f97316',
    ALMOST_CERTAIN:'#ef4444',
  };

  readonly threatFrequencyLabelMap: Record<string, string> = {
    RARE:          'Rare',
    UNLIKELY:      'Peu probable',
    POSSIBLE:      'Possible',
    PROBABLE:      'Probable',
    ALMOST_CERTAIN:'Quasi certain',
  };

  readonly controlStatusColorMap: Record<string, string> = {
    PLANNED:       '#3b82f6',
    IMPLEMENTED:   '#009688',
    UNDER_REVIEW:  '#f59e0b',
    RETIRED:       '#64748b',
  };

  readonly controlStatusLabelMap: Record<string, string> = {
    PLANNED:       'Planifié',
    IMPLEMENTED:   'Implémenté',
    UNDER_REVIEW:  'En révision',
    RETIRED:       'Retiré',
  };

  readonly controlEffectivenessColorMap: Record<string, string> = {
    INEFFECTIVE:       '#ef4444',
    PARTIAL:           '#f97316',
    LARGELY_EFFECTIVE: '#f59e0b',
    FULLY_EFFECTIVE:   '#22c55e',
  };

  readonly controlEffectivenessLabelMap: Record<string, string> = {
    INEFFECTIVE:       'Inefficace',
    PARTIAL:           'Partielle',
    LARGELY_EFFECTIVE: 'Largement efficace',
    FULLY_EFFECTIVE:   'Totalement efficace',
  };

  readonly threatStatusColorMap: Record<string, string> = {
    DRAFT:     '#64748b',
    VALIDATED: '#009688',
  };

  readonly threatStatusLabelMap: Record<string, string> = {
    DRAFT:     'Brouillon',
    VALIDATED: 'Validée',
  };

  readonly strategyColorMap: Record<string, string> = {
    REDUCE:    '#009688',
    ACCEPT:    '#3b82f6',
    TRANSFER:  '#8b5cf6',
    AVOID:     '#ef4444',
    MITIGATE:  '#22c55e',
  };

  readonly lifecycleColorMap: Record<string, string> = {
    ACQUISITION:    '#3b82f6',
    ACTIVE:         '#22c55e',
    MAINTENANCE:    '#f59e0b',
    RETIRED:        '#64748b',
    DECOMMISSIONED: '#1e293b',
  };

  readonly lifecycleLabelMap: Record<string, string> = {
    ACQUISITION:    'Acquisition',
    ACTIVE:         'Actif',
    MAINTENANCE:    'Maintenance',
    RETIRED:        'Retraité',
    DECOMMISSIONED: 'Déclassé',
  };

  constructor(
    private dashboardService: DashboardService,
    private riskRegisterService: RiskRegisterService,
    private riskScenarioService: RiskScenarioService,
    private assetService: AssetService,
    private vulnService: VulnerabilityService,
    private threatService: ThreatService,
    private controlService: ControlService,
    private governanceService: GovernanceService,
    private complianceService: ComplianceService,
    private auditService: AuditService,
    private kriService: KriService,
    public authService: AuthService
  ) {}

  ngOnInit(): void { this.loadData(); }

  ngAfterViewInit(): void {
    if (this.riskSummary && !this.chartsInitialized) {
      setTimeout(() => this.initCharts(), 300);
    }
  }

  ngOnDestroy(): void {
    this.destroyCharts();
    this.destroyAssetCharts();
    this.destroyVulnCharts();
    this.destroyThreatCharts();
    this.destroyControlCharts();
    this.destroyGovCharts();
    this.destroyCompCharts();
    this.destroyAuditCharts();
    this.destroyKpiCharts();
  }

  // ── View switching ────────────────────────────────────────────────────────
  onViewChange(): void {
    this.destroyCharts();
    this.destroyAssetCharts();
    this.destroyVulnCharts();
    this.destroyThreatCharts();
    this.destroyControlCharts();
    this.destroyGovCharts();
    this.destroyCompCharts();
    this.destroyAuditCharts();
    this.destroyKpiCharts();

    if (this.selectedView === 'risks') {
      if (!this.riskSummary) { this.loadRiskData(); }
      else { setTimeout(() => this.initCharts(), 300); }
    } else if (this.selectedView === 'assets') {
      if (!this.assetsLoaded) { this.loadAssetsData(); }
      else { setTimeout(() => this.initAssetCharts(), 300); }
    } else if (this.selectedView === 'vulnerabilities') {
      if (!this.vulnLoaded) { this.loadVulnData(); }
      else { setTimeout(() => this.initVulnCharts(), 300); }
    } else if (this.selectedView === 'threats') {
      if (!this.threatLoaded) { this.loadThreatData(); }
      else { setTimeout(() => this.initThreatCharts(), 300); }
    } else if (this.selectedView === 'controls') {
      if (!this.controlLoaded) { this.loadControlsData(); }
      else { setTimeout(() => this.initControlCharts(), 300); }
    } else if (this.selectedView === 'governance') {
      if (!this.govLoaded) { this.loadGovernanceData(); }
      else { setTimeout(() => this.initGovCharts(), 300); }
    } else if (this.selectedView === 'compliance') {
      if (!this.compLoaded) { this.loadComplianceData(); }
      else { setTimeout(() => this.initCompCharts(), 300); }
    } else if (this.selectedView === 'audit') {
      if (!this.auditLoaded) { this.loadAuditData(); }
      else { setTimeout(() => this.initAuditCharts(), 300); }
    } else if (this.selectedView === 'kpi') {
      if (!this.kpiLoaded) { this.loadKpiData(); }
      else { setTimeout(() => this.initKpiCharts(), 300); }
    }
  }

  loadData(): void { this.loadRiskData(); }

  refreshCurrentView(): void {
    if (this.selectedView === 'risks') {
      this.riskSummary = null; this.loadRiskData();
    } else if (this.selectedView === 'assets') {
      this.assetsLoaded = false; this.loadAssetsData();
    } else if (this.selectedView === 'vulnerabilities') {
      this.vulnLoaded = false; this.loadVulnData();
    } else if (this.selectedView === 'threats') {
      this.threatLoaded = false; this.loadThreatData();
    } else if (this.selectedView === 'controls') {
      this.controlLoaded = false; this.loadControlsData();
    } else if (this.selectedView === 'governance') {
      this.govLoaded = false; this.loadGovernanceData();
    } else if (this.selectedView === 'compliance') {
      this.compLoaded = false; this.loadComplianceData();
    } else if (this.selectedView === 'audit') {
      this.auditLoaded = false; this.loadAuditData();
    } else if (this.selectedView === 'kpi') {
      this.kpiLoaded = false; this.loadKpiData();
    }
  }

  // ── Risk dashboard load ───────────────────────────────────────────────────
  loadRiskData(): void {
    this.loading = true;
    this.error = '';
    forkJoin({
      summary:   this.dashboardService.getSummary(),
      heatmap:   this.dashboardService.getHeatmap(),
      register:  this.riskRegisterService.getAll(0, 500),
      scenarios: this.riskScenarioService.getAll(0, 500),
    }).subscribe({
      next: ({ summary, heatmap, register, scenarios }) => {
        this.riskSummary = summary;
        this.heatmapCells = heatmap.cells ?? [];

        // Build matrix name map
        this.scenarioNameMap = {};
        (register.content ?? []).forEach(e => {
          this.scenarioNameMap[e.scenarioId] = e.scenarioName;
        });

        // Store full register + scenario lists
        this.registerEntries = register.content ?? [];
        this.scenarioList    = scenarios.content ?? [];

        // Overdue reviews: VALIDATED scenarios with nextReviewDue < today
        const today = new Date().toISOString().split('T')[0];
        this.riskOverdueCount = this.scenarioList.filter(
          s => s.status === 'VALIDATED' && s.nextReviewDue && s.nextReviewDue < today
        ).length;

        // Priority level counts
        this.priorityCriticalCount = this.scenarioList.filter(s => s.priorityLevel === 'CRITICAL').length;
        this.priorityHighCount     = this.scenarioList.filter(s => s.priorityLevel === 'HIGH').length;
        this.priorityMediumCount   = this.scenarioList.filter(s => s.priorityLevel === 'MEDIUM').length;
        this.priorityLowCount      = this.scenarioList.filter(s => s.priorityLevel === 'LOW').length;
        this.priorityData = [
          this.priorityCriticalCount,
          this.priorityHighCount,
          this.priorityMediumCount,
          this.priorityLowCount,
        ];

        // Raw vs Residual by level
        const byRaw      = summary.byRawRiskLevel      ?? {};
        const byResidual = summary.byResidualRiskLevel  ?? {};
        this.rawVsResidualRaw      = this.riskLevelOrder.map(l => (byRaw[l] as number)      ?? 0);
        this.rawVsResidualResidual = this.riskLevelOrder.map(l => (byResidual[l] as number) ?? 0);

        // Top 10 entries by rawRiskScore descending
        this.topCriticalEntries = [...this.registerEntries]
          .sort((a, b) => b.rawRiskScore - a.rawRiskScore)
          .slice(0, 10);

        this.loading = false;
        this.buildMatrix();
        setTimeout(() => this.initCharts(), 300);
      },
      error: () => {
        this.error = 'Échec du chargement des données de risque.';
        this.loading = false;
      }
    });
  }

  // ── Assets dashboard load ─────────────────────────────────────────────────
  loadAssetsData(): void {
    this.assetsLoading = true;
    this.assetsError = '';
    forkJoin({
      page:     this.assetService.getAll(0, 500),
      expiring: this.assetService.getExpiring(30),
      overdue:  this.assetService.getOverdue(),
    }).subscribe({
      next: ({ page, expiring, overdue }) => {
        this.assetList      = page.content ?? [];
        this.assetTotalCount = page.total_elements ?? this.assetList.length;
        this.expiringAssets = expiring ?? [];
        this.overdueAssets  = overdue  ?? [];

        // Compute lifecycle counts
        this.assetActiveCount        = this.assetList.filter(a => a.lifecycleStatus === 'ACTIVE').length;
        this.assetMaintenanceCount   = this.assetList.filter(a => a.lifecycleStatus === 'MAINTENANCE').length;
        this.assetAcquisitionCount   = this.assetList.filter(a => a.lifecycleStatus === 'ACQUISITION').length;
        this.assetRetiredCount       = this.assetList.filter(a => a.lifecycleStatus === 'RETIRED').length;
        this.assetDecommissionedCount = this.assetList.filter(a => a.lifecycleStatus === 'DECOMMISSIONED').length;

        // Pre-compute chart data
        const lifecycleCounts: Record<string, number> = {
          ACQUISITION:    this.assetAcquisitionCount,
          ACTIVE:         this.assetActiveCount,
          MAINTENANCE:    this.assetMaintenanceCount,
          RETIRED:        this.assetRetiredCount,
          DECOMMISSIONED: this.assetDecommissionedCount,
        };
        const nonZero = Object.entries(lifecycleCounts).filter(([, v]) => v > 0);
        this.assetLifecycleLabels = nonZero.map(([k]) => this.lifecycleLabelMap[k] ?? k);
        this.assetLifecycleData   = nonZero.map(([, v]) => v);
        this.assetLifecycleColors = nonZero.map(([k]) => this.lifecycleColorMap[k] ?? '#64748b');

        this.assetsLoaded  = true;
        this.assetsLoading = false;
        setTimeout(() => this.initAssetCharts(), 300);
      },
      error: () => {
        this.assetsError  = 'Échec du chargement des données d\'actifs.';
        this.assetsLoading = false;
      }
    });
  }

  // ── Matrix — computed once ────────────────────────────────────────────────
  private buildMatrix(): void {
    const rows: MatrixRow[] = [];
    for (let l = 4; l >= 1; l--) {
      const cells = [1, 2, 3, 4].map(i => {
        const score = l * i;
        const cell  = this.heatmapCells.find(c => c.likelihood === l && c.impact === i);
        const names = (cell?.scenarioIds ?? []).map(id => this.scenarioNameMap[id] ?? id);
        return {
          key:        `${l}x${i}`,
          score,
          names,
          bg:         this.scoreBg(score),
          border:     this.scoreBorder(score),
          scoreColor: this.scoreColor(score),
        };
      });
      rows.push({ likelihood: l, cells });
    }
    this.matrixRows = rows;
  }

  private scoreBg(score: number): string {
    if (score >= 12) return 'rgba(239,68,68,0.22)';
    if (score >= 8)  return 'rgba(249,115,22,0.2)';
    if (score >= 4)  return 'rgba(245,158,11,0.18)';
    return 'rgba(34,197,94,0.13)';
  }

  private scoreBorder(score: number): string {
    if (score >= 12) return 'rgba(239,68,68,0.45)';
    if (score >= 8)  return 'rgba(249,115,22,0.4)';
    if (score >= 4)  return 'rgba(245,158,11,0.38)';
    return 'rgba(34,197,94,0.32)';
  }

  private scoreColor(score: number): string {
    if (score >= 12) return '#ef4444';
    if (score >= 8)  return '#f97316';
    if (score >= 4)  return '#f59e0b';
    return '#22c55e';
  }

  // ── Risk Charts ───────────────────────────────────────────────────────────
  destroyCharts(): void {
    [this.categoryChart, this.statusChart, this.trendChart,
     this.rawVsResidualChart, this.priorityChart].forEach(c => c?.destroy());
    this.categoryChart = this.statusChart = this.trendChart = null;
    this.rawVsResidualChart = this.priorityChart = null;
    this.chartsInitialized = false;
  }

  initCharts(): void {
    if (!this.riskSummary) return;
    this.destroyCharts();
    try {
      this.setupCategoryChart();
      this.setupStatusChart();
      this.setupTrendChart();
      this.setupRawVsResidualChart();
      this.setupPriorityChart();
      this.chartsInitialized = true;
    } catch (e) {
      console.error('Chart init error', e);
    }
  }

  // ── Asset Charts ──────────────────────────────────────────────────────────
  destroyAssetCharts(): void {
    this.assetLifecycleChart?.destroy();
    this.assetLifecycleChart = null;
  }

  initAssetCharts(): void {
    if (!this.assetsLoaded) return;
    this.destroyAssetCharts();
    try {
      this.setupLifecycleChart();
    } catch (e) {
      console.error('Asset chart init error', e);
    }
  }

  private setupLifecycleChart(): void {
    const ctx = document.getElementById('assetLifecycleChart') as HTMLCanvasElement;
    if (!ctx || !this.assetLifecycleData.length) return;

    this.assetLifecycleChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: this.assetLifecycleLabels,
        datasets: [{
          data: this.assetLifecycleData,
          backgroundColor: this.assetLifecycleColors,
          borderColor: 'rgba(15,20,30,0.8)',
          borderWidth: 2,
          hoverOffset: 8,
          spacing: 2,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: { display: false },
          tooltip: {
            ...this.tooltipDefaults(),
            callbacks: {
              label: (ctx) => {
                const total = (ctx.dataset.data as number[]).reduce((a, b) => a + b, 0);
                const pct = total ? Math.round((ctx.raw as number) / total * 100) : 0;
                return ` ${ctx.label}: ${ctx.raw} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }

  // ── Vulnerabilities load ──────────────────────────────────────────────────
  loadVulnData(): void {
    this.vulnLoading = true;
    this.vulnError = '';
    this.vulnService.getAll(0, 500).subscribe({
      next: (page) => {
        this.vulnList       = page.content ?? [];
        this.vulnTotalCount = page.totalElements ?? this.vulnList.length;

        // Criticality counts
        this.vulnCriticalCount = this.vulnList.filter(v => v.criticality === 'CRITICAL').length;
        this.vulnHighCount     = this.vulnList.filter(v => v.criticality === 'HIGH').length;
        this.vulnMediumCount   = this.vulnList.filter(v => v.criticality === 'MEDIUM').length;
        this.vulnLowCount      = this.vulnList.filter(v => v.criticality === 'LOW').length;

        // Status counts
        this.vulnOpenCount        = this.vulnList.filter(v => v.status === 'OPEN').length;
        this.vulnInTreatmentCount = this.vulnList.filter(v => v.status === 'IN_TREATMENT').length;
        this.vulnResolvedCount    = this.vulnList.filter(v => v.status === 'RESOLVED').length;
        this.vulnAcceptedCount    = this.vulnList.filter(v => v.status === 'ACCEPTED').length;

        // Source counts
        this.vulnScanCount   = this.vulnList.filter(v => v.source === 'SCAN').length;
        this.vulnManualCount = this.vulnList.filter(v => v.source === 'MANUAL').length;
        this.vulnCveCount    = this.vulnList.filter(v => v.source === 'CVE').length;

        // Top 10 by CVSS
        this.topCvssVulns = [...this.vulnList]
          .filter(v => v.cvssScore != null)
          .sort((a, b) => (b.cvssScore ?? 0) - (a.cvssScore ?? 0))
          .slice(0, 10);

        // Pre-compute criticality chart data (non-zero only)
        const critRaw: [string, number][] = [
          ['CRITICAL', this.vulnCriticalCount],
          ['HIGH',     this.vulnHighCount],
          ['MEDIUM',   this.vulnMediumCount],
          ['LOW',      this.vulnLowCount],
        ];
        const critCounts = critRaw.filter(([, v]) => (v as number) > 0);
        this.vulnCriticalityLabels = critCounts.map(([k]) => k);
        this.vulnCriticalityData   = critCounts.map(([, v]) => v as number);
        this.vulnCriticalityColors = critCounts.map(([k]) => this.riskLevelColors[k] ?? '#64748b');

        // Pre-compute status chart data (non-zero only)
        const statusRaw: [string, number][] = [
          ['OPEN',         this.vulnOpenCount],
          ['IN_TREATMENT', this.vulnInTreatmentCount],
          ['RESOLVED',     this.vulnResolvedCount],
          ['ACCEPTED',     this.vulnAcceptedCount],
        ];
        const statusCounts = statusRaw.filter(([, v]) => (v as number) > 0);
        this.vulnStatusLabels = statusCounts.map(([k]) => this.vulnStatusLabelMap[k] ?? k);
        this.vulnStatusData   = statusCounts.map(([, v]) => v as number);
        this.vulnStatusColors = statusCounts.map(([k]) => this.statusColorMap[k] ?? '#64748b');

        this.vulnLoaded  = true;
        this.vulnLoading = false;
        setTimeout(() => this.initVulnCharts(), 300);
      },
      error: () => {
        this.vulnError  = 'Échec du chargement des données de vulnérabilités.';
        this.vulnLoading = false;
      }
    });
  }

  // ── Vulnerability Charts ──────────────────────────────────────────────────
  destroyVulnCharts(): void {
    this.vulnCriticalityChart?.destroy();
    this.vulnStatusChart?.destroy();
    this.vulnCriticalityChart = null;
    this.vulnStatusChart = null;
  }

  initVulnCharts(): void {
    if (!this.vulnLoaded) return;
    this.destroyVulnCharts();
    try {
      this.setupVulnCriticalityChart();
      this.setupVulnStatusChart();
    } catch (e) {
      console.error('Vuln chart init error', e);
    }
  }

  private setupVulnCriticalityChart(): void {
    const ctx = document.getElementById('vulnCriticalityChart') as HTMLCanvasElement;
    if (!ctx || !this.vulnCriticalityData.length) return;
    this.vulnCriticalityChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: this.vulnCriticalityLabels,
        datasets: [{
          data: this.vulnCriticalityData,
          backgroundColor: this.vulnCriticalityColors,
          borderColor: 'rgba(15,20,30,0.8)',
          borderWidth: 2,
          hoverOffset: 8,
          spacing: 2,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: { display: false },
          tooltip: {
            ...this.tooltipDefaults(),
            callbacks: {
              label: (c) => {
                const total = (c.dataset.data as number[]).reduce((a, b) => a + b, 0);
                const pct = total ? Math.round((c.raw as number) / total * 100) : 0;
                return ` ${c.label}: ${c.raw} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }

  private setupVulnStatusChart(): void {
    const ctx = document.getElementById('vulnStatusChart') as HTMLCanvasElement;
    if (!ctx || !this.vulnStatusData.length) return;
    this.vulnStatusChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.vulnStatusLabels,
        datasets: [{
          label: 'Vulnérabilités',
          data: this.vulnStatusData,
          backgroundColor: this.vulnStatusColors.map(c => c + 'bb'),
          borderColor: this.vulnStatusColors,
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { ...this.tooltipDefaults() }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#94a3b8', font: { size: 11 } },
            border: { color: 'rgba(255,255,255,0.08)' }
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(0,150,136,0.08)' },
            ticks: { color: '#94a3b8', font: { size: 11 }, precision: 0 },
            border: { color: 'rgba(255,255,255,0.08)' }
          }
        }
      }
    });
  }

  // ── Vuln color helpers ────────────────────────────────────────────────────
  getVulnSourceColor(source: string): string  { return this.vulnSourceColorMap[source]  ?? '#64748b'; }
  getVulnSourceBg(source: string): string     { return (this.vulnSourceColorMap[source] ?? '#64748b') + '22'; }
  getVulnSourceLabel(source: string): string  { return this.vulnSourceLabelMap[source]  ?? source; }
  getCriticalityColor2(c: string): string     { return this.riskLevelColors[c] ?? '#64748b'; }
  getCriticalityBg(c: string): string         { return (this.riskLevelColors[c] ?? '#64748b') + '22'; }
  getVulnStatusColor(s: string): string       { return this.statusColorMap[s] ?? '#64748b'; }
  getVulnStatusBg(s: string): string          { return (this.statusColorMap[s] ?? '#64748b') + '22'; }
  getVulnStatusLabel(s: string): string       { return this.vulnStatusLabelMap[s] ?? s; }

  // ── Threats load ──────────────────────────────────────────────────────────
  loadThreatData(): void {
    this.threatLoading = true;
    this.threatError = '';
    this.threatService.getAll(0, 500).subscribe({
      next: (page) => {
        this.threatList       = page.content ?? [];
        this.threatTotalCount = page.totalElements ?? this.threatList.length;

        const today = new Date().toISOString().split('T')[0];

        // Severity counts
        this.threatCriticalCount = this.threatList.filter(t => t.severity === 'CRITICAL').length;
        this.threatHighCount     = this.threatList.filter(t => t.severity === 'HIGH').length;
        this.threatMediumCount   = this.threatList.filter(t => t.severity === 'MEDIUM').length;
        this.threatLowCount      = this.threatList.filter(t => t.severity === 'LOW').length;

        // Status counts
        this.threatValidatedCount = this.threatList.filter(t => t.status === 'VALIDATED').length;
        this.threatDraftCount     = this.threatList.filter(t => t.status === 'DRAFT').length;

        // Origin counts
        this.threatInternalCount = this.threatList.filter(t => t.origin === 'INTERNAL').length;
        this.threatExternalCount = this.threatList.filter(t => t.origin === 'EXTERNAL').length;
        this.threatBothCount     = this.threatList.filter(t => t.origin === 'BOTH').length;

        // Frequency counts (ordered by severity)
        const freqOrder = ['ALMOST_CERTAIN', 'PROBABLE', 'POSSIBLE', 'UNLIKELY', 'RARE'];
        this.threatFrequencyCounts = freqOrder
          .map(f => ({
            label: this.threatFrequencyLabelMap[f] ?? f,
            value: this.threatList.filter(t => t.frequency === f).length,
            color: this.threatFrequencyColorMap[f] ?? '#64748b',
          }))
          .filter(f => f.value > 0);

        // Overdue review: VALIDATED + nextReviewDue < today
        this.threatOverdueList = this.threatList.filter(
          t => t.status === 'VALIDATED' && t.nextReviewDue && t.nextReviewDue < today
        );
        this.threatOverdueReviewCount = this.threatOverdueList.length;

        // Top 10 by severity order
        const sevOrder: Record<string, number> = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
        this.topThreats = [...this.threatList]
          .sort((a, b) => (sevOrder[b.severity] ?? 0) - (sevOrder[a.severity] ?? 0))
          .slice(0, 10);

        // Pre-compute severity chart
        const sevRaw: [string, number][] = [
          ['CRITICAL', this.threatCriticalCount],
          ['HIGH',     this.threatHighCount],
          ['MEDIUM',   this.threatMediumCount],
          ['LOW',      this.threatLowCount],
        ];
        const sevNonZero = sevRaw.filter(([, v]) => (v as number) > 0);
        this.threatSeverityLabels = sevNonZero.map(([k]) => k);
        this.threatSeverityData   = sevNonZero.map(([, v]) => v as number);
        this.threatSeverityColors = sevNonZero.map(([k]) => this.riskLevelColors[k] ?? '#64748b');

        // Pre-compute type chart (count per type, non-zero)
        const typeKeys = ['MALWARE', 'PHISHING', 'DDOS', 'INSIDER', 'PHYSICAL', 'SOCIAL_ENGINEERING', 'OTHER'];
        const typeRaw: [string, number][] = typeKeys.map(k => [k, this.threatList.filter(t => t.type === k).length]);
        const typeNonZero = typeRaw.filter(([, v]) => (v as number) > 0);
        this.threatTypeLabels = typeNonZero.map(([k]) => this.threatTypeLabelMap[k] ?? k);
        this.threatTypeData   = typeNonZero.map(([, v]) => v as number);
        this.threatTypeColors = typeNonZero.map(([k]) => this.threatTypeColorMap[k] ?? '#64748b');

        this.threatLoaded  = true;
        this.threatLoading = false;
        setTimeout(() => this.initThreatCharts(), 300);
      },
      error: () => {
        this.threatError   = 'Échec du chargement des données de menaces.';
        this.threatLoading = false;
      }
    });
  }

  // ── Threat charts ─────────────────────────────────────────────────────────
  destroyThreatCharts(): void {
    this.threatSeverityChart?.destroy();
    this.threatTypeChart?.destroy();
    this.threatSeverityChart = null;
    this.threatTypeChart = null;
  }

  initThreatCharts(): void {
    if (!this.threatLoaded) return;
    this.destroyThreatCharts();
    try {
      this.setupThreatSeverityChart();
      this.setupThreatTypeChart();
    } catch (e) {
      console.error('Threat chart init error', e);
    }
  }

  private setupThreatSeverityChart(): void {
    const ctx = document.getElementById('threatSeverityChart') as HTMLCanvasElement;
    if (!ctx || !this.threatSeverityData.length) return;
    this.threatSeverityChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: this.threatSeverityLabels,
        datasets: [{
          data: this.threatSeverityData,
          backgroundColor: this.threatSeverityColors,
          borderColor: 'rgba(15,20,30,0.8)',
          borderWidth: 2,
          hoverOffset: 8,
          spacing: 2,
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: '68%',
        plugins: {
          legend: { display: false },
          tooltip: {
            ...this.tooltipDefaults(),
            callbacks: {
              label: (c) => {
                const total = (c.dataset.data as number[]).reduce((a, b) => a + b, 0);
                const pct = total ? Math.round((c.raw as number) / total * 100) : 0;
                return ` ${c.label}: ${c.raw} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }

  private setupThreatTypeChart(): void {
    const ctx = document.getElementById('threatTypeChart') as HTMLCanvasElement;
    if (!ctx || !this.threatTypeData.length) return;
    this.threatTypeChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.threatTypeLabels,
        datasets: [{
          label: 'Menaces',
          data: this.threatTypeData,
          backgroundColor: this.threatTypeColors.map(c => c + 'bb'),
          borderColor: this.threatTypeColors,
          borderWidth: 2,
          borderRadius: 6,
          borderSkipped: false,
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { ...this.tooltipDefaults() }
        },
        scales: {
          x: {
            beginAtZero: true,
            grid: { color: 'rgba(0,150,136,0.08)' },
            ticks: { color: '#94a3b8', font: { size: 11 }, precision: 0 },
            border: { color: 'rgba(255,255,255,0.08)' }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#94a3b8', font: { size: 11 } },
            border: { color: 'rgba(255,255,255,0.08)' }
          }
        }
      }
    });
  }

  // ── Threat color helpers ──────────────────────────────────────────────────
  getThreatSeverityColor(s: string): string  { return this.riskLevelColors[s] ?? '#64748b'; }
  getThreatSeverityBg(s: string): string     { return (this.riskLevelColors[s] ?? '#64748b') + '22'; }
  getThreatStatusColor(s: string): string    { return this.threatStatusColorMap[s] ?? '#64748b'; }
  getThreatStatusBg(s: string): string       { return (this.threatStatusColorMap[s] ?? '#64748b') + '22'; }
  getThreatStatusLabel(s: string): string    { return this.threatStatusLabelMap[s] ?? s; }
  getThreatOriginColor(o: string): string    { return this.threatOriginColorMap[o] ?? '#64748b'; }
  getThreatOriginBg(o: string): string       { return (this.threatOriginColorMap[o] ?? '#64748b') + '22'; }
  getThreatTypeLabel(t: string): string      { return this.threatTypeLabelMap[t] ?? t; }
  getThreatTypeColor(t: string): string      { return this.threatTypeColorMap[t] ?? '#64748b'; }
  getThreatTypeColorBg(t: string): string    { return (this.threatTypeColorMap[t] ?? '#64748b') + '22'; }
  getThreatTypeBorder(t: string): string     { return (this.threatTypeColorMap[t] ?? '#64748b') + '55'; }
  getFrequencyLabel(f: string): string       { return this.threatFrequencyLabelMap[f] ?? f; }

  private tooltipDefaults() {
    return {
      backgroundColor: 'rgba(15,20,30,0.95)',
      titleColor: '#e2e8f0',
      bodyColor: '#94a3b8',
      borderColor: 'rgba(0,150,136,0.4)',
      borderWidth: 1,
      padding: 12,
      boxPadding: 5,
    };
  }

  setupCategoryChart(): void {
    const ctx = document.getElementById('categoryChart') as HTMLCanvasElement;
    if (!ctx) return;
    const entries = Object.entries(this.riskSummary!.byRawRiskLevel ?? {});
    const labels = entries.map(([k]) => k);
    const data   = entries.map(([, v]) => v as number);
    const colors = labels.map(l => this.riskLevelColors[l] ?? '#64748b');

    this.categoryChart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels,
        datasets: [{ data, backgroundColor: colors, borderColor: 'rgba(15,20,30,0.8)', borderWidth: 2, hoverOffset: 10 }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            ...this.tooltipDefaults(),
            callbacks: {
              label: (ctx) => {
                const total = (ctx.dataset.data as number[]).reduce((a, b) => a + b, 0);
                const pct = total ? Math.round((ctx.raw as number) / total * 100) : 0;
                return ` ${ctx.label}: ${ctx.raw} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }

  setupStatusChart(): void {
    const ctx = document.getElementById('statusChart') as HTMLCanvasElement;
    if (!ctx) return;
    const entries = Object.entries(this.riskSummary!.byScenarioStatus ?? {});
    const labels = entries.map(([k]) => k);
    const data   = entries.map(([, v]) => v as number);
    const colors = labels.map(l => this.statusColorMap[l] ?? '#64748b');

    this.statusChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{ data, backgroundColor: colors, borderColor: 'rgba(15,20,30,0.8)', borderWidth: 2, hoverOffset: 8, spacing: 2 }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: { display: false },
          tooltip: {
            ...this.tooltipDefaults(),
            callbacks: {
              label: (ctx) => {
                const total = (ctx.dataset.data as number[]).reduce((a, b) => a + b, 0);
                const pct = total ? Math.round((ctx.raw as number) / total * 100) : 0;
                return ` ${ctx.label}: ${ctx.raw} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }

  setupTrendChart(): void {
    const ctx = document.getElementById('trendChart') as HTMLCanvasElement;
    if (!ctx) return;
    const entries = Object.entries(this.riskSummary!.byTreatmentStrategy ?? {});
    const labels = entries.map(([k]) => k);
    const data   = entries.map(([, v]) => v as number);
    const colors = labels.map(l => this.strategyColorMap[l] ?? '#009688');

    this.trendChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Scénarios',
          data,
          backgroundColor: colors.map(c => c + 'bb'),
          borderColor: colors,
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { ...this.tooltipDefaults() }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#94a3b8', font: { size: 11 } },
            border: { color: 'rgba(255,255,255,0.08)' }
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(0,150,136,0.08)' },
            ticks: { color: '#94a3b8', font: { size: 11 }, precision: 0 },
            border: { color: 'rgba(255,255,255,0.08)' }
          }
        }
      }
    });
  }

  // ── Extra risk charts ─────────────────────────────────────────────────────
  private setupRawVsResidualChart(): void {
    const ctx = document.getElementById('rawVsResidualChart') as HTMLCanvasElement;
    if (!ctx) return;
    const levelColors = ['#ef4444', '#f97316', '#f59e0b', '#22c55e'];
    this.rawVsResidualChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.rawVsResidualLabels,
        datasets: [
          {
            label: 'Risque brut',
            data: this.rawVsResidualRaw,
            backgroundColor: levelColors.map(c => c + '99'),
            borderColor: levelColors,
            borderWidth: 2,
            borderRadius: 6,
            borderSkipped: false,
          },
          {
            label: 'Risque résiduel',
            data: this.rawVsResidualResidual,
            backgroundColor: levelColors.map(c => c + '44'),
            borderColor: levelColors.map(c => c + 'aa'),
            borderWidth: 2,
            borderRadius: 6,
            borderSkipped: false,
          },
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            labels: { color: '#94a3b8', font: { size: 11 }, boxWidth: 12, padding: 14 }
          },
          tooltip: { ...this.tooltipDefaults() }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#94a3b8', font: { size: 11 } },
            border: { color: 'rgba(255,255,255,0.08)' }
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(0,150,136,0.08)' },
            ticks: { color: '#94a3b8', font: { size: 11 }, precision: 0 },
            border: { color: 'rgba(255,255,255,0.08)' }
          }
        }
      }
    });
  }

  private setupPriorityChart(): void {
    const ctx = document.getElementById('priorityChart') as HTMLCanvasElement;
    if (!ctx || !this.priorityData.some(v => v > 0)) return;
    this.priorityChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.priorityDisplayLabels,
        datasets: [{
          label: 'Scénarios',
          data: this.priorityData,
          backgroundColor: this.priorityColors.map(c => c + 'bb'),
          borderColor: this.priorityColors,
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { ...this.tooltipDefaults() }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#94a3b8', font: { size: 11 } },
            border: { color: 'rgba(255,255,255,0.08)' }
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(0,150,136,0.08)' },
            ticks: { color: '#94a3b8', font: { size: 11 }, precision: 0 },
            border: { color: 'rgba(255,255,255,0.08)' }
          }
        }
      }
    });
  }

  // ── Controls load ─────────────────────────────────────────────────────────
  loadControlsData(): void {
    this.controlLoading = true;
    this.controlError = '';
    this.controlService.getAll(0, 500).subscribe({
      next: (page) => {
        this.controlList       = page.content ?? [];
        this.controlTotalCount = page.totalElements ?? this.controlList.length;

        // Status counts
        this.controlPlannedCount     = this.controlList.filter(c => c.status === 'PLANNED').length;
        this.controlImplementedCount = this.controlList.filter(c => c.status === 'IMPLEMENTED').length;
        this.controlUnderReviewCount = this.controlList.filter(c => c.status === 'UNDER_REVIEW').length;
        this.controlRetiredCount     = this.controlList.filter(c => c.status === 'RETIRED').length;

        // Effectiveness counts
        this.controlFullyEffectiveCount = this.controlList.filter(c => c.effectiveness === 'FULLY_EFFECTIVE').length;
        this.controlIneffectiveCount    = this.controlList.filter(c => c.effectiveness === 'INEFFECTIVE').length;

        // Top 10 by most recently updated (createdAt desc as fallback)
        this.topControls = [...this.controlList]
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
          .slice(0, 10);

        // Pre-compute status chart (non-zero)
        const statusRaw: [string, number][] = [
          ['IMPLEMENTED',  this.controlImplementedCount],
          ['PLANNED',      this.controlPlannedCount],
          ['UNDER_REVIEW', this.controlUnderReviewCount],
          ['RETIRED',      this.controlRetiredCount],
        ];
        const statusNonZero = statusRaw.filter(([, v]) => (v as number) > 0);
        this.controlStatusLabels = statusNonZero.map(([k]) => this.controlStatusLabelMap[k] ?? k);
        this.controlStatusData   = statusNonZero.map(([, v]) => v as number);
        this.controlStatusColors = statusNonZero.map(([k]) => this.controlStatusColorMap[k] ?? '#64748b');

        // Pre-compute effectiveness chart (non-zero)
        const effRaw: [string, number][] = [
          ['FULLY_EFFECTIVE',   this.controlList.filter(c => c.effectiveness === 'FULLY_EFFECTIVE').length],
          ['LARGELY_EFFECTIVE', this.controlList.filter(c => c.effectiveness === 'LARGELY_EFFECTIVE').length],
          ['PARTIAL',           this.controlList.filter(c => c.effectiveness === 'PARTIAL').length],
          ['INEFFECTIVE',       this.controlIneffectiveCount],
        ];
        const effNonZero = effRaw.filter(([, v]) => (v as number) > 0);
        this.controlEffectivenessLabels = effNonZero.map(([k]) => this.controlEffectivenessLabelMap[k] ?? k);
        this.controlEffectivenessData   = effNonZero.map(([, v]) => v as number);
        this.controlEffectivenessColors = effNonZero.map(([k]) => this.controlEffectivenessColorMap[k] ?? '#64748b');

        this.controlLoaded  = true;
        this.controlLoading = false;
        setTimeout(() => this.initControlCharts(), 300);
      },
      error: () => {
        this.controlError   = 'Échec du chargement des données de contrôles.';
        this.controlLoading = false;
      }
    });
  }

  // ── Controls charts ───────────────────────────────────────────────────────
  destroyControlCharts(): void {
    this.controlStatusChart?.destroy();
    this.controlEffectivenessChart?.destroy();
    this.controlStatusChart = null;
    this.controlEffectivenessChart = null;
  }

  initControlCharts(): void {
    if (!this.controlLoaded) return;
    this.destroyControlCharts();
    try {
      this.setupControlStatusChart();
      this.setupControlEffectivenessChart();
    } catch (e) {
      console.error('Control chart init error', e);
    }
  }

  private setupControlStatusChart(): void {
    const ctx = document.getElementById('controlStatusChart') as HTMLCanvasElement;
    if (!ctx || !this.controlStatusData.length) return;
    this.controlStatusChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: this.controlStatusLabels,
        datasets: [{
          data: this.controlStatusData,
          backgroundColor: this.controlStatusColors,
          borderColor: 'rgba(15,20,30,0.8)',
          borderWidth: 2,
          hoverOffset: 8,
          spacing: 2,
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: '68%',
        plugins: {
          legend: { display: false },
          tooltip: {
            ...this.tooltipDefaults(),
            callbacks: {
              label: (c) => {
                const total = (c.dataset.data as number[]).reduce((a, b) => a + b, 0);
                const pct = total ? Math.round((c.raw as number) / total * 100) : 0;
                return ` ${c.label}: ${c.raw} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }

  private setupControlEffectivenessChart(): void {
    const ctx = document.getElementById('controlEffectivenessChart') as HTMLCanvasElement;
    if (!ctx || !this.controlEffectivenessData.length) return;
    this.controlEffectivenessChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.controlEffectivenessLabels,
        datasets: [{
          label: 'Contrôles',
          data: this.controlEffectivenessData,
          backgroundColor: this.controlEffectivenessColors.map(c => c + 'bb'),
          borderColor: this.controlEffectivenessColors,
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { ...this.tooltipDefaults() }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#94a3b8', font: { size: 11 } },
            border: { color: 'rgba(255,255,255,0.08)' }
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(0,150,136,0.08)' },
            ticks: { color: '#94a3b8', font: { size: 11 }, precision: 0 },
            border: { color: 'rgba(255,255,255,0.08)' }
          }
        }
      }
    });
  }

  // ── Governance load ───────────────────────────────────────────────────────
  loadGovernanceData(): void {
    this.govLoading = true;
    this.govError = '';
    forkJoin({
      policies:        this.governanceService.getPolicies(0, 500),
      documents:       this.governanceService.getDocuments(0, 500),
      responsibilities: this.governanceService.getResponsibilities(0, 500),
    }).subscribe({
      next: ({ policies, documents, responsibilities }) => {
        this.govPolicies        = policies.content ?? [];
        this.govDocuments       = documents.content ?? [];
        this.govResponsibilities = responsibilities.content ?? [];

        this.govPolicyTotal = policies.totalElements ?? this.govPolicies.length;
        this.govDocTotal    = documents.totalElements ?? this.govDocuments.length;
        this.govRespTotal   = responsibilities.totalElements ?? this.govResponsibilities.length;

        // Policy status counts
        this.govPolicyDraftCount       = this.govPolicies.filter(p => p.status === 'DRAFT').length;
        this.govPolicyUnderReviewCount = this.govPolicies.filter(p => p.status === 'UNDER_REVIEW').length;
        this.govPolicyApprovedCount    = this.govPolicies.filter(p => p.status === 'APPROVED').length;
        this.govPolicyDeprecatedCount  = this.govPolicies.filter(p => p.status === 'DEPRECATED').length;

        // Document status counts
        this.govDocDraftCount     = this.govDocuments.filter(d => d.status === 'DRAFT').length;
        this.govDocPublishedCount = this.govDocuments.filter(d => d.status === 'PUBLISHED').length;
        this.govDocArchivedCount  = this.govDocuments.filter(d => d.status === 'ARCHIVED').length;
        this.govDocObsoleteCount  = this.govDocuments.filter(d => d.status === 'OBSOLETE').length;

        // Responsibility status counts
        this.govRespActiveCount    = this.govResponsibilities.filter(r => r.status === 'ACTIVE').length;
        this.govRespCompletedCount = this.govResponsibilities.filter(r => r.status === 'COMPLETED').length;

        // Recent items (5 most recent by createdAt)
        this.recentPolicies  = [...this.govPolicies]
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .slice(0, 5);
        this.recentDocuments = [...this.govDocuments]
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .slice(0, 5);

        // Pre-compute policy status chart
        const policyRaw: [string, number][] = [
          ['APPROVED',     this.govPolicyApprovedCount],
          ['UNDER_REVIEW', this.govPolicyUnderReviewCount],
          ['DRAFT',        this.govPolicyDraftCount],
          ['DEPRECATED',   this.govPolicyDeprecatedCount],
        ];
        const policyNonZero = policyRaw.filter(([, v]) => (v as number) > 0);
        this.govPolicyStatusLabels = policyNonZero.map(([k]) => this.policyStatusLabelMap[k] ?? k);
        this.govPolicyStatusData   = policyNonZero.map(([, v]) => v as number);
        this.govPolicyStatusColors = policyNonZero.map(([k]) => this.policyStatusColorMap[k] ?? '#64748b');

        // Pre-compute doc status chart
        const docRaw: [string, number][] = [
          ['PUBLISHED', this.govDocPublishedCount],
          ['DRAFT',     this.govDocDraftCount],
          ['ARCHIVED',  this.govDocArchivedCount],
          ['OBSOLETE',  this.govDocObsoleteCount],
        ];
        const docNonZero = docRaw.filter(([, v]) => (v as number) > 0);
        this.govDocStatusLabels = docNonZero.map(([k]) => this.docStatusLabelMap[k] ?? k);
        this.govDocStatusData   = docNonZero.map(([, v]) => v as number);
        this.govDocStatusColors = docNonZero.map(([k]) => this.docStatusColorMap[k] ?? '#64748b');

        this.govLoaded  = true;
        this.govLoading = false;
        setTimeout(() => this.initGovCharts(), 300);
      },
      error: () => {
        this.govError   = 'Échec du chargement des données de gouvernance.';
        this.govLoading = false;
      }
    });
  }

  // ── Governance charts ─────────────────────────────────────────────────────
  destroyGovCharts(): void {
    this.govPolicyStatusChart?.destroy();
    this.govDocStatusChart?.destroy();
    this.govPolicyStatusChart = null;
    this.govDocStatusChart = null;
  }

  initGovCharts(): void {
    if (!this.govLoaded) return;
    this.destroyGovCharts();
    try {
      this.setupGovPolicyChart();
      this.setupGovDocChart();
    } catch (e) {
      console.error('Gov chart init error', e);
    }
  }

  private setupGovPolicyChart(): void {
    const ctx = document.getElementById('govPolicyStatusChart') as HTMLCanvasElement;
    if (!ctx || !this.govPolicyStatusData.length) return;
    this.govPolicyStatusChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: this.govPolicyStatusLabels,
        datasets: [{
          data: this.govPolicyStatusData,
          backgroundColor: this.govPolicyStatusColors,
          borderColor: 'rgba(15,20,30,0.8)',
          borderWidth: 2,
          hoverOffset: 8,
          spacing: 2,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: { display: false },
          tooltip: {
            ...this.tooltipDefaults(),
            callbacks: {
              label: (ctx) => {
                const total = (ctx.dataset.data as number[]).reduce((a, b) => a + b, 0);
                const pct = total ? Math.round((ctx.raw as number) / total * 100) : 0;
                return ` ${ctx.label}: ${ctx.raw} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }

  private setupGovDocChart(): void {
    const ctx = document.getElementById('govDocStatusChart') as HTMLCanvasElement;
    if (!ctx || !this.govDocStatusData.length) return;
    this.govDocStatusChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: this.govDocStatusLabels,
        datasets: [{
          data: this.govDocStatusData,
          backgroundColor: this.govDocStatusColors,
          borderColor: 'rgba(15,20,30,0.8)',
          borderWidth: 2,
          hoverOffset: 8,
          spacing: 2,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: { display: false },
          tooltip: {
            ...this.tooltipDefaults(),
            callbacks: {
              label: (ctx) => {
                const total = (ctx.dataset.data as number[]).reduce((a, b) => a + b, 0);
                const pct = total ? Math.round((ctx.raw as number) / total * 100) : 0;
                return ` ${ctx.label}: ${ctx.raw} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }

  // ── KPI load ──────────────────────────────────────────────────────────────
  loadKpiData(): void {
    this.kpiLoading = true;
    this.kpiError = '';
    forkJoin({
      kriSummary:   this.kriService.getSummary(),
      kriAll:       this.kriService.getAll(0, 500),
      kriBreached:  this.kriService.getBreached(),
      riskSummary:  this.dashboardService.getSummary(),
      assets:       this.assetService.getAll(0, 500),
      vulns:        this.vulnService.getAll(0, 500),
      controls:     this.controlService.getAll(0, 500),
      findings:     this.auditService.getFindings(0, 500),
      evaluations:  this.complianceService.getEvaluations(0, 500),
      policies:     this.governanceService.getPolicies(0, 500),
    }).subscribe({
      next: ({ kriSummary, kriAll, kriBreached, riskSummary, assets, vulns, controls, findings, evaluations, policies }) => {
        // KRI
        this.kriSummaryData  = kriSummary;
        this.kriAllList      = kriAll.content ?? [];
        this.kriBreachedList = kriBreached ?? [];
        this.kriTotal        = kriAll.totalElements ?? this.kriAllList.length;
        this.kriNormalCount  = kriSummary.NORMAL  ?? 0;
        this.kriWarningCount = kriSummary.WARNING  ?? 0;
        this.kriBreachCount  = kriSummary.BREACH   ?? 0;
        this.kriWarningList  = this.kriAllList.filter(k => k.status === 'WARNING');

        // Cross-domain KPIs
        this.kpiTotalRisks    = riskSummary.totalRisks      ?? 0;
        this.kpiOpenRisks     = riskSummary.openRisks        ?? 0;
        this.kpiTreatedRisks  = riskSummary.treatedRisks     ?? 0;

        const assetList       = assets.content ?? [];
        this.kpiTotalAssets   = assets.total_elements ?? assetList.length;
        this.kpiActiveAssets  = assetList.filter(a => a.lifecycleStatus === 'ACTIVE').length;

        const vulnList        = vulns.content ?? [];
        this.kpiTotalVulns    = vulns.totalElements ?? vulnList.length;
        this.kpiCriticalVulns = vulnList.filter(v => v.criticality === 'CRITICAL').length;
        this.kpiResolvedVulns = vulnList.filter(v => v.status === 'RESOLVED' || v.status === 'ACCEPTED').length;

        const controlList         = controls.content ?? [];
        this.kpiTotalControls     = controls.totalElements ?? controlList.length;
        this.kpiImplementedControls = controlList.filter(c => c.status === 'IMPLEMENTED').length;

        const findingList         = findings.content ?? [];
        this.kpiTotalFindings     = findings.totalElements ?? findingList.length;
        this.kpiOpenFindings      = findingList.filter(f => f.status === 'OPEN').length;
        this.kpiResolvedFindings  = findingList.filter(f => f.status === 'RESOLVED' || f.status === 'ACCEPTED').length;

        const evalList            = evaluations.content ?? [];
        this.kpiTotalEvaluations  = evaluations.totalElements ?? evalList.length;
        this.kpiCompletedEvaluations = evalList.filter(e => e.status === 'COMPLETED').length;

        const policyList          = policies.content ?? [];
        this.kpiTotalPolicies     = policies.totalElements ?? policyList.length;
        this.kpiApprovedPolicies  = policyList.filter(p => p.status === 'APPROVED').length;

        // KRI status chart
        const kriRaw: [string, number][] = [
          ['NORMAL',  this.kriNormalCount],
          ['WARNING', this.kriWarningCount],
          ['BREACH',  this.kriBreachCount],
        ];
        const kriNonZero = kriRaw.filter(([, v]) => (v as number) > 0);
        this.kriStatusLabels = kriNonZero.map(([k]) => this.kriStatusLabelMap[k] ?? k);
        this.kriStatusData   = kriNonZero.map(([, v]) => v as number);
        this.kriStatusColors = kriNonZero.map(([k]) => this.kriStatusColorMap[k] ?? '#64748b');

        // Domain health scores (0–100)
        const pct = (num: number, den: number) => den > 0 ? Math.round(num / den * 100) : 0;
        const scores = [
          pct(this.kpiTreatedRisks, this.kpiTotalRisks),
          pct(this.kpiActiveAssets, this.kpiTotalAssets),
          pct(this.kpiResolvedVulns, this.kpiTotalVulns),
          pct(this.kpiImplementedControls, this.kpiTotalControls),
          pct(this.kpiCompletedEvaluations, this.kpiTotalEvaluations),
          pct(this.kpiResolvedFindings, this.kpiTotalFindings),
          pct(this.kpiApprovedPolicies, this.kpiTotalPolicies),
          pct(this.kriNormalCount, this.kriTotal),
        ];
        const labels = ['Risques', 'Actifs', 'Vulnérabilités', 'Contrôles', 'Conformité', 'Audit', 'Gouvernance', 'KRI'];
        const icons  = ['bi-shield-exclamation', 'bi-hdd-stack', 'bi-bug', 'bi-toggles', 'bi-check2-all', 'bi-clipboard-check', 'bi-building', 'bi-speedometer2'];
        const colors = ['#ef4444', '#3b82f6', '#f97316', '#009688', '#8b5cf6', '#f59e0b', '#06b6d4', '#22c55e'];
        this.domainHealthScores = labels.map((l, i) => ({ label: l, score: scores[i], icon: icons[i], color: colors[i] }));
        this.radarLabels = labels;
        this.radarData   = scores;

        this.kpiLoaded  = true;
        this.kpiLoading = false;
        setTimeout(() => this.initKpiCharts(), 300);
      },
      error: () => {
        this.kpiError   = 'Échec du chargement des données KPI.';
        this.kpiLoading = false;
      }
    });
  }

  // ── KPI charts ────────────────────────────────────────────────────────────
  destroyKpiCharts(): void {
    this.kriStatusChart?.destroy();
    this.domainRadarChart?.destroy();
    this.kriStatusChart  = null;
    this.domainRadarChart = null;
  }

  initKpiCharts(): void {
    if (!this.kpiLoaded) return;
    this.destroyKpiCharts();
    try {
      this.setupKriStatusChart();
      this.setupDomainRadarChart();
    } catch (e) {
      console.error('KPI chart init error', e);
    }
  }

  private setupKriStatusChart(): void {
    const ctx = document.getElementById('kriStatusChart') as HTMLCanvasElement;
    if (!ctx || !this.kriStatusData.length) return;
    this.kriStatusChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: this.kriStatusLabels,
        datasets: [{
          data: this.kriStatusData,
          backgroundColor: this.kriStatusColors,
          borderColor: 'rgba(15,20,30,0.8)',
          borderWidth: 2,
          hoverOffset: 8,
          spacing: 2,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: { display: false },
          tooltip: {
            ...this.tooltipDefaults(),
            callbacks: {
              label: (c) => {
                const total = (c.dataset.data as number[]).reduce((a, b) => a + b, 0);
                const pct = total ? Math.round((c.raw as number) / total * 100) : 0;
                return ` ${c.label}: ${c.raw} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }

  private setupDomainRadarChart(): void {
    const ctx = document.getElementById('domainRadarChart') as HTMLCanvasElement;
    if (!ctx || !this.radarData.length) return;
    this.domainRadarChart = new Chart(ctx, {
      type: 'radar',
      data: {
        labels: this.radarLabels,
        datasets: [{
          label: 'Santé du domaine (%)',
          data: this.radarData,
          backgroundColor: 'rgba(0,150,136,0.15)',
          borderColor: '#009688',
          borderWidth: 2,
          pointBackgroundColor: '#009688',
          pointBorderColor: '#fff',
          pointBorderWidth: 1.5,
          pointRadius: 4,
          pointHoverRadius: 6,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            min: 0,
            max: 100,
            ticks: {
              stepSize: 25,
              color: '#64748b',
              font: { size: 10 },
              backdropColor: 'transparent',
            },
            pointLabels: {
              color: '#94a3b8',
              font: { size: 11 },
            },
            grid: { color: 'rgba(0,150,136,0.12)' },
            angleLines: { color: 'rgba(0,150,136,0.12)' },
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            ...this.tooltipDefaults(),
            callbacks: {
              label: (c) => ` ${c.label}: ${c.raw}%`
            }
          }
        }
      }
    });
  }

  // ── KPI color helpers ──────────────────────────────────────────────────────
  getKriStatusColor(s: string): string { return this.kriStatusColorMap[s] ?? '#64748b'; }
  getKriStatusBg(s: string): string    { return (this.kriStatusColorMap[s] ?? '#64748b') + '22'; }
  getKriStatusLabel(s: string): string { return this.kriStatusLabelMap[s] ?? s; }

  getDomainScoreColor(score: number): string {
    if (score >= 75) return '#009688';
    if (score >= 50) return '#f59e0b';
    if (score >= 25) return '#f97316';
    return '#ef4444';
  }

  getKriThresholdLabel(k: Kri): string {
    if (k.currentValue == null) return '—';
    const dir = k.thresholdDirection;
    if (dir === 'ABOVE') return k.currentValue > k.breachThreshold ? 'Dépassement ↑' : k.currentValue > k.warningThreshold ? 'Avertissement ↑' : 'Normal';
    return k.currentValue < k.breachThreshold ? 'Dépassement ↓' : k.currentValue < k.warningThreshold ? 'Avertissement ↓' : 'Normal';
  }

  // ── Audit load ────────────────────────────────────────────────────────────
  loadAuditData(): void {
    this.auditLoading = true;
    this.auditError = '';
    forkJoin({
      campaigns:       this.auditService.getCampaigns(0, 500),
      findings:        this.auditService.getFindings(0, 500),
      recommendations: this.auditService.getRecommendations(0, 500),
    }).subscribe({
      next: ({ campaigns, findings, recommendations }) => {
        this.auditCampaigns        = campaigns.content ?? [];
        this.auditFindings         = findings.content ?? [];
        this.auditRecommendations  = recommendations.content ?? [];

        this.auditCampaignTotal = campaigns.totalElements ?? this.auditCampaigns.length;
        this.auditFindingTotal  = findings.totalElements ?? this.auditFindings.length;
        this.auditRecoTotal     = recommendations.totalElements ?? this.auditRecommendations.length;

        // Campaign status counts
        this.auditCampaignPlannedCount    = this.auditCampaigns.filter(c => !c.status || c.status === 'PLANNED').length;
        this.auditCampaignInProgressCount = this.auditCampaigns.filter(c => c.status === 'IN_PROGRESS').length;
        this.auditCampaignUnderReviewCount = this.auditCampaigns.filter(c => c.status === 'UNDER_REVIEW').length;
        this.auditCampaignCompletedCount  = this.auditCampaigns.filter(c => c.status === 'COMPLETED').length;
        this.auditCampaignCancelledCount  = this.auditCampaigns.filter(c => c.status === 'CANCELLED').length;

        // Finding severity counts
        this.auditFindingCriticalCount = this.auditFindings.filter(f => f.severity === 'CRITICAL').length;
        this.auditFindingMajorCount    = this.auditFindings.filter(f => f.severity === 'MAJOR').length;
        this.auditFindingMinorCount    = this.auditFindings.filter(f => f.severity === 'MINOR').length;
        this.auditFindingInfoCount     = this.auditFindings.filter(f => f.severity === 'INFORMATIONAL').length;

        // Finding status counts
        this.auditFindingOpenCount       = this.auditFindings.filter(f => f.status === 'OPEN').length;
        this.auditFindingInProgressCount = this.auditFindings.filter(f => f.status === 'IN_PROGRESS').length;
        this.auditFindingResolvedCount   = this.auditFindings.filter(f => f.status === 'RESOLVED').length;
        this.auditFindingAcceptedCount   = this.auditFindings.filter(f => f.status === 'ACCEPTED').length;

        // Recommendation status counts
        this.auditRecoOpenCount        = this.auditRecommendations.filter(r => r.status === 'OPEN').length;
        this.auditRecoInProgressCount  = this.auditRecommendations.filter(r => r.status === 'IN_PROGRESS').length;
        this.auditRecoImplementedCount = this.auditRecommendations.filter(r => r.status === 'IMPLEMENTED').length;
        this.auditRecoCancelledCount   = this.auditRecommendations.filter(r => r.status === 'CANCELLED').length;

        // Recent campaigns (5 most recent)
        this.recentCampaigns = [...this.auditCampaigns]
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .slice(0, 5);

        // Open findings sorted by severity (CRITICAL first)
        const severityOrder = ['CRITICAL', 'MAJOR', 'MINOR', 'INFORMATIONAL'];
        this.openFindings = [...this.auditFindings]
          .filter(f => f.status === 'OPEN' || f.status === 'IN_PROGRESS')
          .sort((a, b) => severityOrder.indexOf(a.severity) - severityOrder.indexOf(b.severity))
          .slice(0, 8);

        // Urgent recommendations: OPEN or IN_PROGRESS, sorted by dueDate asc
        this.urgentRecommendations = [...this.auditRecommendations]
          .filter(r => r.status === 'OPEN' || r.status === 'IN_PROGRESS')
          .sort((a, b) => {
            if (!a.dueDate && !b.dueDate) return 0;
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return a.dueDate.localeCompare(b.dueDate);
          })
          .slice(0, 8);

        // Pre-compute finding severity chart
        const sevRaw: [string, number][] = [
          ['CRITICAL',      this.auditFindingCriticalCount],
          ['MAJOR',         this.auditFindingMajorCount],
          ['MINOR',         this.auditFindingMinorCount],
          ['INFORMATIONAL', this.auditFindingInfoCount],
        ];
        const sevNonZero = sevRaw.filter(([, v]) => (v as number) > 0);
        this.auditFindingSeverityLabels = sevNonZero.map(([k]) => this.auditFindingSeverityLabelMap[k] ?? k);
        this.auditFindingSeverityData   = sevNonZero.map(([, v]) => v as number);
        this.auditFindingSeverityColors = sevNonZero.map(([k]) => this.auditFindingSeverityColorMap[k] ?? '#64748b');

        // Pre-compute campaign status chart
        const campRaw: [string, number][] = [
          ['PLANNED',      this.auditCampaignPlannedCount],
          ['IN_PROGRESS',  this.auditCampaignInProgressCount],
          ['UNDER_REVIEW', this.auditCampaignUnderReviewCount],
          ['COMPLETED',    this.auditCampaignCompletedCount],
          ['CANCELLED',    this.auditCampaignCancelledCount],
        ];
        const campNonZero = campRaw.filter(([, v]) => (v as number) > 0);
        this.auditCampaignStatusLabels = campNonZero.map(([k]) => this.auditCampaignStatusLabelMap[k] ?? k);
        this.auditCampaignStatusData   = campNonZero.map(([, v]) => v as number);
        this.auditCampaignStatusColors = campNonZero.map(([k]) => this.auditCampaignStatusColorMap[k] ?? '#64748b');

        this.auditLoaded  = true;
        this.auditLoading = false;
        setTimeout(() => this.initAuditCharts(), 300);
      },
      error: () => {
        this.auditError   = 'Échec du chargement des données d\'audit.';
        this.auditLoading = false;
      }
    });
  }

  // ── Audit charts ──────────────────────────────────────────────────────────
  destroyAuditCharts(): void {
    this.auditFindingSeverityChart?.destroy();
    this.auditCampaignStatusChart?.destroy();
    this.auditFindingSeverityChart = null;
    this.auditCampaignStatusChart  = null;
  }

  initAuditCharts(): void {
    if (!this.auditLoaded) return;
    this.destroyAuditCharts();
    try {
      this.setupAuditFindingSeverityChart();
      this.setupAuditCampaignStatusChart();
    } catch (e) {
      console.error('Audit chart init error', e);
    }
  }

  private setupAuditFindingSeverityChart(): void {
    const ctx = document.getElementById('auditFindingSeverityChart') as HTMLCanvasElement;
    if (!ctx || !this.auditFindingSeverityData.length) return;
    this.auditFindingSeverityChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: this.auditFindingSeverityLabels,
        datasets: [{
          data: this.auditFindingSeverityData,
          backgroundColor: this.auditFindingSeverityColors,
          borderColor: 'rgba(15,20,30,0.8)',
          borderWidth: 2,
          hoverOffset: 8,
          spacing: 2,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: { display: false },
          tooltip: {
            ...this.tooltipDefaults(),
            callbacks: {
              label: (ctx) => {
                const total = (ctx.dataset.data as number[]).reduce((a, b) => a + b, 0);
                const pct = total ? Math.round((ctx.raw as number) / total * 100) : 0;
                return ` ${ctx.label}: ${ctx.raw} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }

  private setupAuditCampaignStatusChart(): void {
    const ctx = document.getElementById('auditCampaignStatusChart') as HTMLCanvasElement;
    if (!ctx || !this.auditCampaignStatusData.length) return;
    this.auditCampaignStatusChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.auditCampaignStatusLabels,
        datasets: [{
          label: 'Campagnes',
          data: this.auditCampaignStatusData,
          backgroundColor: this.auditCampaignStatusColors.map(c => c + 'bb'),
          borderColor: this.auditCampaignStatusColors,
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { ...this.tooltipDefaults() }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#94a3b8', font: { size: 11 } },
            border: { color: 'rgba(255,255,255,0.08)' }
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(0,150,136,0.08)' },
            ticks: { color: '#94a3b8', font: { size: 11 }, precision: 0 },
            border: { color: 'rgba(255,255,255,0.08)' }
          }
        }
      }
    });
  }

  // ── Audit color helpers ────────────────────────────────────────────────────
  getAuditCampaignStatusColor(s: string): string  { return this.auditCampaignStatusColorMap[s]  ?? '#64748b'; }
  getAuditCampaignStatusBg(s: string): string     { return (this.auditCampaignStatusColorMap[s]  ?? '#64748b') + '22'; }
  getAuditCampaignStatusLabel(s: string): string  { return this.auditCampaignStatusLabelMap[s]  ?? s; }
  getAuditFindingSeverityColor(s: string): string { return this.auditFindingSeverityColorMap[s]  ?? '#64748b'; }
  getAuditFindingSeverityBg(s: string): string    { return (this.auditFindingSeverityColorMap[s] ?? '#64748b') + '22'; }
  getAuditFindingSeverityLabel(s: string): string { return this.auditFindingSeverityLabelMap[s]  ?? s; }
  getAuditFindingStatusColor(s: string): string   { return this.auditFindingStatusColorMap[s]    ?? '#64748b'; }
  getAuditFindingStatusBg(s: string): string      { return (this.auditFindingStatusColorMap[s]   ?? '#64748b') + '22'; }
  getAuditFindingStatusLabel(s: string): string   { return this.auditFindingStatusLabelMap[s]    ?? s; }
  getAuditFindingTypeColor(s: string): string     { return this.auditFindingTypeColorMap[s]      ?? '#64748b'; }
  getAuditFindingTypeBg(s: string): string        { return (this.auditFindingTypeColorMap[s]     ?? '#64748b') + '22'; }
  getAuditFindingTypeLabel(s: string): string     { return this.auditFindingTypeLabelMap[s]      ?? s; }
  getAuditRecoStatusColor(s: string): string      { return this.auditRecoStatusColorMap[s]       ?? '#64748b'; }
  getAuditRecoStatusBg(s: string): string         { return (this.auditRecoStatusColorMap[s]      ?? '#64748b') + '22'; }
  getAuditRecoStatusLabel(s: string): string      { return this.auditRecoStatusLabelMap[s]       ?? s; }

  // ── Compliance load ───────────────────────────────────────────────────────
  loadComplianceData(): void {
    this.compLoading = true;
    this.compError = '';
    forkJoin({
      frameworks:  this.complianceService.getFrameworks(0, 500),
      evaluations: this.complianceService.getEvaluations(0, 500),
      actionPlans: this.complianceService.getActionPlans(0, 500),
    }).subscribe({
      next: ({ frameworks, evaluations, actionPlans }) => {
        this.compFrameworks   = frameworks.content ?? [];
        this.compEvaluations  = evaluations.content ?? [];
        this.compActionPlans  = actionPlans.content ?? [];

        this.compFrameworkTotal = frameworks.totalElements ?? this.compFrameworks.length;
        this.compEvalTotal      = evaluations.totalElements ?? this.compEvaluations.length;
        this.compActionTotal    = actionPlans.totalElements ?? this.compActionPlans.length;

        // Evaluation status counts
        this.compEvalPlannedCount    = this.compEvaluations.filter(e => !e.status || e.status === 'PLANNED').length;
        this.compEvalInProgressCount = this.compEvaluations.filter(e => e.status === 'IN_PROGRESS').length;
        this.compEvalCompletedCount  = this.compEvaluations.filter(e => e.status === 'COMPLETED').length;
        this.compEvalCancelledCount  = this.compEvaluations.filter(e => e.status === 'CANCELLED').length;

        // Action plan status counts
        this.compActionOpenCount       = this.compActionPlans.filter(a => a.status === 'OPEN').length;
        this.compActionInProgressCount = this.compActionPlans.filter(a => a.status === 'IN_PROGRESS').length;
        this.compActionCompletedCount  = this.compActionPlans.filter(a => a.status === 'COMPLETED').length;
        this.compActionCancelledCount  = this.compActionPlans.filter(a => a.status === 'CANCELLED').length;

        // Action plan priority counts
        this.compActionCriticalCount = this.compActionPlans.filter(a => a.priority === 'CRITICAL').length;
        this.compActionHighCount     = this.compActionPlans.filter(a => a.priority === 'HIGH').length;
        this.compActionMediumCount   = this.compActionPlans.filter(a => a.priority === 'MEDIUM').length;
        this.compActionLowCount      = this.compActionPlans.filter(a => a.priority === 'LOW').length;

        // Framework by type
        const typeCounts: Record<string, number> = {};
        this.compFrameworks.forEach(f => {
          const t = f.frameworkType ?? 'OTHER';
          typeCounts[t] = (typeCounts[t] ?? 0) + 1;
        });
        this.compFrameworkByType = Object.entries(typeCounts)
          .filter(([, v]) => v > 0)
          .map(([k, v]) => ({
            label: this.frameworkTypeLabelMap[k] ?? k,
            value: v,
            color: this.frameworkTypeColorMap[k] ?? '#64748b',
          }));

        // Recent evaluations (5 most recent)
        this.recentEvaluations = [...this.compEvaluations]
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .slice(0, 5);

        // Urgent action plans: OPEN or IN_PROGRESS, sorted by dueDate asc, top 8
        const today = new Date().toISOString().split('T')[0];
        this.urgentActionPlans = [...this.compActionPlans]
          .filter(a => a.status === 'OPEN' || a.status === 'IN_PROGRESS')
          .sort((a, b) => {
            if (!a.dueDate && !b.dueDate) return 0;
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return a.dueDate.localeCompare(b.dueDate);
          })
          .slice(0, 8);

        // Pre-compute eval status chart
        const evalRaw: [string, number][] = [
          ['PLANNED',     this.compEvalPlannedCount],
          ['IN_PROGRESS', this.compEvalInProgressCount],
          ['COMPLETED',   this.compEvalCompletedCount],
          ['CANCELLED',   this.compEvalCancelledCount],
        ];
        const evalNonZero = evalRaw.filter(([, v]) => (v as number) > 0);
        this.compEvalStatusLabels = evalNonZero.map(([k]) => this.evalStatusLabelMap[k] ?? k);
        this.compEvalStatusData   = evalNonZero.map(([, v]) => v as number);
        this.compEvalStatusColors = evalNonZero.map(([k]) => this.evalStatusColorMap[k] ?? '#64748b');

        // Pre-compute action priority chart
        const prioRaw: [string, number][] = [
          ['CRITICAL', this.compActionCriticalCount],
          ['HIGH',     this.compActionHighCount],
          ['MEDIUM',   this.compActionMediumCount],
          ['LOW',      this.compActionLowCount],
        ];
        const prioNonZero = prioRaw.filter(([, v]) => (v as number) > 0);
        this.compActionPriorityLabels = prioNonZero.map(([k]) => this.actionPriorityLabelMap[k] ?? k);
        this.compActionPriorityData   = prioNonZero.map(([, v]) => v as number);
        this.compActionPriorityColors = prioNonZero.map(([k]) => this.actionPriorityColorMap[k] ?? '#64748b');

        this.compLoaded  = true;
        this.compLoading = false;
        setTimeout(() => this.initCompCharts(), 300);
      },
      error: () => {
        this.compError   = 'Échec du chargement des données de conformité.';
        this.compLoading = false;
      }
    });
  }

  // ── Compliance charts ─────────────────────────────────────────────────────
  destroyCompCharts(): void {
    this.compEvalStatusChart?.destroy();
    this.compActionPriorityChart?.destroy();
    this.compEvalStatusChart = null;
    this.compActionPriorityChart = null;
  }

  initCompCharts(): void {
    if (!this.compLoaded) return;
    this.destroyCompCharts();
    try {
      this.setupCompEvalChart();
      this.setupCompActionPriorityChart();
    } catch (e) {
      console.error('Compliance chart init error', e);
    }
  }

  private setupCompEvalChart(): void {
    const ctx = document.getElementById('compEvalStatusChart') as HTMLCanvasElement;
    if (!ctx || !this.compEvalStatusData.length) return;
    this.compEvalStatusChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: this.compEvalStatusLabels,
        datasets: [{
          data: this.compEvalStatusData,
          backgroundColor: this.compEvalStatusColors,
          borderColor: 'rgba(15,20,30,0.8)',
          borderWidth: 2,
          hoverOffset: 8,
          spacing: 2,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: { display: false },
          tooltip: {
            ...this.tooltipDefaults(),
            callbacks: {
              label: (ctx) => {
                const total = (ctx.dataset.data as number[]).reduce((a, b) => a + b, 0);
                const pct = total ? Math.round((ctx.raw as number) / total * 100) : 0;
                return ` ${ctx.label}: ${ctx.raw} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }

  private setupCompActionPriorityChart(): void {
    const ctx = document.getElementById('compActionPriorityChart') as HTMLCanvasElement;
    if (!ctx || !this.compActionPriorityData.length) return;
    this.compActionPriorityChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.compActionPriorityLabels,
        datasets: [{
          label: "Plans d'action",
          data: this.compActionPriorityData,
          backgroundColor: this.compActionPriorityColors.map(c => c + 'bb'),
          borderColor: this.compActionPriorityColors,
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { ...this.tooltipDefaults() }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#94a3b8', font: { size: 11 } },
            border: { color: 'rgba(255,255,255,0.08)' }
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(0,150,136,0.08)' },
            ticks: { color: '#94a3b8', font: { size: 11 }, precision: 0 },
            border: { color: 'rgba(255,255,255,0.08)' }
          }
        }
      }
    });
  }

  // ── Compliance color helpers ───────────────────────────────────────────────
  getEvalStatusColor(s: string): string       { return this.evalStatusColorMap[s] ?? '#64748b'; }
  getEvalStatusBg(s: string): string          { return (this.evalStatusColorMap[s] ?? '#64748b') + '22'; }
  getEvalStatusLabel(s: string): string       { return this.evalStatusLabelMap[s] ?? s; }
  getActionStatusColor(s: string): string     { return this.actionStatusColorMap[s] ?? '#64748b'; }
  getActionStatusBg(s: string): string        { return (this.actionStatusColorMap[s] ?? '#64748b') + '22'; }
  getActionStatusLabel(s: string): string     { return this.actionStatusLabelMap[s] ?? s; }
  getActionPriorityColor(p: string): string   { return this.actionPriorityColorMap[p] ?? '#64748b'; }
  getActionPriorityBg(p: string): string      { return (this.actionPriorityColorMap[p] ?? '#64748b') + '22'; }
  getActionPriorityLabel(p: string): string   { return this.actionPriorityLabelMap[p] ?? p; }
  getFrameworkTypeColor(t: string): string    { return this.frameworkTypeColorMap[t] ?? '#64748b'; }
  getFrameworkTypeBg(t: string): string       { return (this.frameworkTypeColorMap[t] ?? '#64748b') + '22'; }
  getFrameworkTypeLabel(t: string): string    { return this.frameworkTypeLabelMap[t] ?? t; }

  // ── Governance color helpers ───────────────────────────────────────────────
  getPolicyStatusColor(s: string): string { return this.policyStatusColorMap[s] ?? '#64748b'; }
  getPolicyStatusBg(s: string): string    { return (this.policyStatusColorMap[s] ?? '#64748b') + '22'; }
  getPolicyStatusLabel(s: string): string { return this.policyStatusLabelMap[s] ?? s; }
  getDocStatusColor(s: string): string    { return this.docStatusColorMap[s] ?? '#64748b'; }
  getDocStatusBg(s: string): string       { return (this.docStatusColorMap[s] ?? '#64748b') + '22'; }
  getDocStatusLabel(s: string): string    { return this.docStatusLabelMap[s] ?? s; }

  // ── Controls color helpers ─────────────────────────────────────────────────
  getControlStatusColor(s: string): string      { return this.controlStatusColorMap[s] ?? '#64748b'; }
  getControlStatusBg(s: string): string         { return (this.controlStatusColorMap[s] ?? '#64748b') + '22'; }
  getControlStatusLabel(s: string): string      { return this.controlStatusLabelMap[s] ?? s; }
  getControlEffColor(e: string): string         { return this.controlEffectivenessColorMap[e] ?? '#64748b'; }
  getControlEffBg(e: string): string            { return (this.controlEffectivenessColorMap[e] ?? '#64748b') + '22'; }
  getControlEffLabel(e: string): string         { return this.controlEffectivenessLabelMap[e] ?? e; }

  // ── Risk register helpers ─────────────────────────────────────────────────
  getRawLevelColor(level: string): string  { return this.riskLevelColors[level] ?? '#64748b'; }
  getRawLevelBg(level: string): string     { return (this.riskLevelColors[level] ?? '#64748b') + '22'; }
  getStrategyColor(s: string): string      { return this.strategyColorMap[s] ?? '#64748b'; }
  getStrategyBg(s: string): string         { return (this.strategyColorMap[s] ?? '#64748b') + '22'; }
  getPriorityColor(p: string): string      { return this.riskLevelColors[p] ?? '#64748b'; }
  getPriorityBg(p: string): string         { return (this.riskLevelColors[p] ?? '#64748b') + '22'; }
  getReductionColor(rate: number): string  {
    if (rate >= 50) return '#22c55e';
    if (rate >= 25) return '#f59e0b';
    return '#ef4444';
  }

  // ── Color helpers ─────────────────────────────────────────────────────────
  getCategoryColor(level: string): string  { return this.riskLevelColors[level]  ?? '#64748b'; }
  getStatusColor(status: string): string   { return this.statusColorMap[status]   ?? '#64748b'; }
  getRiskLevelColor(level: string): string { return this.riskLevelColors[level]   ?? '#64748b'; }
  getRiskLevelBg(level: string): string    { return (this.riskLevelColors[level]  ?? '#64748b') + '22'; }
  getStatusBg(status: string): string      { return (this.statusColorMap[status]  ?? '#64748b') + '22'; }
  getLifecycleColor(status: string): string { return this.lifecycleColorMap[status] ?? '#64748b'; }
  getLifecycleBg(status: string): string    { return (this.lifecycleColorMap[status] ?? '#64748b') + '22'; }
  getLifecycleLabel(status: string): string { return this.lifecycleLabelMap[status] ?? status; }

  getCriticalityColor(score: number | undefined): string {
    if (!score) return '#64748b';
    if (score >= 10) return '#ef4444';
    if (score >= 7)  return '#f97316';
    if (score >= 4)  return '#f59e0b';
    return '#22c55e';
  }

  formatDate(d: string | undefined): string {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('fr-FR');
  }
}
