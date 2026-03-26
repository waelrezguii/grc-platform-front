import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, Subject } from 'rxjs';
import { Asset } from '../models/asset.model';
import { Threat } from '../models/threat.model';
import { RiskScenario } from '../models/risk-scenario.model';
import { Vulnerability } from '../models/vulnerability.model';
import { environment } from '../../../environments/environment';
import { Risk, SeverityLevel, FrequencyLevel, RiskStatus, RiskCategory, AssetType } from '../models/risk.model';
import { RiskEvaluation, RiskEvaluationHistory } from '../models/risk-evaluation.model';
import { catchError, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = environment.apiUrl;
  private useMockData = false; // Use real API data
  
  // Subject to notify when risk scenarios are updated
  private riskScenariosRefreshSubject = new Subject<void>();
  
  // Observable that components can subscribe to
  public riskScenariosRefresh$ = this.riskScenariosRefreshSubject.asObservable();

  constructor(private http: HttpClient) { }

  // Method to trigger a refresh
  refreshRiskScenarios(): void {
    console.log('Triggering risk scenarios refresh');
    this.riskScenariosRefreshSubject.next();
  }

  // Assets
  getAllAssets(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/assets`).pipe(
      catchError(error => {
        console.warn('Error fetching assets from API, using mock data:', error);
        if (this.useMockData) {
          return of(this.getMockAssets());
        }
        throw error;
      })
    );
  }

  getAssetById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/assets/${id}`);
  }

  getAssetValue(id: number): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/assets/${id}/value`);
  }

  createAsset(asset: any): Observable<any> {
    const payload = this.prepareAssetPayload(asset);
    return this.http.post<any>(`${this.apiUrl}/assets`, payload).pipe(
      catchError(error => {
        console.warn('Error creating asset, using mock data:', error);
        if (this.useMockData) {
          // Generate a mock asset with ID and return it
          const mockAsset = {
            ...payload,
            id: Math.floor(Math.random() * 1000) + 1,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          console.log('Created mock asset:', mockAsset);
          return of(mockAsset);
        }
        throw error;
      })
    );
  }

  updateAsset(id: number, asset: any): Observable<any> {
    const payload = this.prepareAssetPayload({ ...asset, id });
    return this.http.put<any>(`${this.apiUrl}/assets/${id}`, payload);
  }

  private prepareAssetPayload(asset: any): any {
    const base: any = {
      type: asset.type,
      description: asset.description || ''
    };

    // For PROCESSUS, RESSOURCE_HUMAINE, and LOCAL: only availability, set C and I to null
    if (asset.type === 'PROCESSUS' || asset.type === 'RESSOURCE_HUMAINE' || asset.type === 'LOCAL') {
      base.availability = Number(asset.availability ?? 0);
      base.confidentiality = null;
      base.integrity = null;
    } else {
      // For other types: all three CIA
      base.confidentiality = Number(asset.confidentiality ?? 0);
      base.integrity = Number(asset.integrity ?? 0);
      base.availability = Number(asset.availability ?? 0);
    }

    // Per-type mapping
    switch (asset.type) {
      case 'PROCESSUS':
        base.name = asset.name;
        base.directionCentrale = asset.directionCentrale;
        base.direction = asset.direction;
        base.processusDescription = asset.processusDescription;
        // Don't send confidentiality and integrity - only availability
        delete base.confidentiality;
        delete base.integrity;
        break;
      case 'INFORMATION':
        base.name = asset.name || asset.informationDonnees || 'Information Asset';
        base.directionCentrale = asset.directionCentrale;
        base.direction = asset.direction;
        base.informationDonnees = asset.informationDonnees;
        if (asset.linkedProcessus) base.linkedProcessus = asset.linkedProcessus;
        break;
      case 'APPLICATION':
        base.name = asset.name || 'Application';
        base.directionAllowMaxConfidentialite = asset.directionAllowMaxConfidentialite;
        base.directionAllowMaxIntegrite = asset.directionAllowMaxIntegrite;
        base.directionAllowMaxDisponibilite = asset.directionAllowMaxDisponibilite;
        if (asset.linkedInformations) base.linkedInformations = asset.linkedInformations;
        break;
      case 'EQUIPEMENT':
        base.name = asset.name || 'Equipment';
        base.directionCentrale = asset.directionCentrale;
        base.direction = asset.direction;
        if (asset.linkedInformations) base.linkedInformations = asset.linkedInformations;
        break;
      case 'DOCUMENT_PHYSIQUE':
        base.name = asset.name || 'Physical Document';
        base.directionCentrale = asset.directionCentrale;
        base.direction = asset.direction;
        if (asset.linkedInformations) base.linkedInformations = asset.linkedInformations;
        break;
      case 'FOURNISSEUR':
        base.name = asset.name || 'Supplier';
        base.directionAllowMaxConfidentialite = asset.directionAllowMaxConfidentialite;
        base.directionAllowMaxIntegrite = asset.directionAllowMaxIntegrite;
        base.directionAllowMaxDisponibilite = asset.directionAllowMaxDisponibilite;
        if (asset.linkedInformations) base.linkedInformations = asset.linkedInformations;
        break;
      case 'RESSOURCE_HUMAINE':
        base.name = asset.name || 'Human Resource';
        base.directionCentrale = asset.directionCentrale;
        base.direction = asset.direction;
        if (asset.linkedProcessus) base.linkedProcessus = asset.linkedProcessus;
        // Don't send confidentiality and integrity - only availability
        delete base.confidentiality;
        delete base.integrity;
        break;
      case 'LOCAL':
        base.name = asset.name || 'Location';
        base.typeLocal = asset.typeLocal;
        base.direction = asset.direction;
        if (asset.linkedProcessus) base.linkedProcessus = asset.linkedProcessus;
        // Don't send confidentiality and integrity - only availability
        delete base.confidentiality;
        delete base.integrity;
        break;
    }
    return base;
  }

  deleteAsset(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/assets/${id}`);
  }

  getDependentAssets(id: number): Observable<Asset[]> {
    return this.http.get<Asset[]>(`${this.apiUrl}/assets/${id}/dependencies`);
  }

  // Risk Scenarios
  getAllRiskScenarios(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/risk-scenarios`).pipe(
      catchError(error => {
        console.warn('Error fetching risk scenarios from API, using mock data:', error);
        if (this.useMockData) {
          return of(this.getMockRiskScenarios());
        }
        throw error;
      })
    );
  }

  getRiskScenarioById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/risk-scenarios/${id}`).pipe(
      catchError(error => {
        console.warn(`Error fetching risk scenario ${id} from API, using mock data:`, error);
        if (this.useMockData) {
          const scenario = this.getMockRiskScenarios().find(s => s.id === id);
          return of(scenario || null);
        }
        throw error;
      })
    );
  }

  getRiskScenariosByAssetId(assetId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/risk-scenarios/by-asset/${assetId}`);
  }

  getRiskValue(id: number): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/risk-scenarios/${id}/value`);
  }

  createRiskScenario(scenario: any): Observable<any> {
    console.log('Creating risk scenario with data:', scenario);
    
    // Extract IDs from objects if present
    const assetId = scenario.asset?.id || scenario.assetId || scenario.primaryInformationAssetId || scenario.primaryProcessAssetId;
    const threatId = scenario.threat?.id || scenario.threatId;
    const vulnerabilityId = scenario.vulnerability?.id || scenario.vulnerabilityId;
    const threatIds: number[] = scenario.threatIds || (threatId ? [threatId] : []);
    const vulnerabilityIds: number[] = scenario.vulnerabilityIds || (vulnerabilityId ? [vulnerabilityId] : []);
    
    // Associated assets passed as objects -> convert to IDs
    const associatedAssetIds: number[] = Array.isArray(scenario.associatedAssets)
      ? scenario.associatedAssets
          .filter((a: any) => a && a.id)
          .map((a: any) => a.id)
      : [];
    
    // Create simplified payload with just IDs that match the backend DTO
    const simplifiedPayload = {
      assetId: assetId,
      threatId: threatId,
      vulnerabilityId: vulnerabilityId,
      // Optional arrays for future backend handling (tolerated if ignored)
      threatIds: threatIds.length ? threatIds : undefined,
      vulnerabilityIds: vulnerabilityIds.length ? vulnerabilityIds : undefined,
      // Associated assets to propagate to backend
      associatedAssetIds: associatedAssetIds.length ? associatedAssetIds : undefined,
      impact: scenario.impact,
      frequency: scenario.frequency,
      name: scenario.name || 'Risk Scenario',
      description: scenario.description || 'Risk scenario description'
    };
    
    console.log('Sending simplified payload to API:', simplifiedPayload);
    
    return this.http.post<any>(`${this.apiUrl}/risk-scenarios`, simplifiedPayload).pipe(
      catchError(error => {
        console.error('Error creating risk scenario:', error);
        if (this.useMockData) {
          // Create a mock risk scenario
          const mockScenario = {
            ...simplifiedPayload,
            id: Math.floor(Math.random() * 1000) + 1,
            asset: { id: assetId, name: 'Mock Asset' },
            threat: { id: threatId, name: 'Mock Threat' },
            vulnerability: { id: vulnerabilityId, name: 'Mock Vulnerability' }
          };
          return of(mockScenario);
        }
        throw error;
      })
    );
  }

  updateRiskScenario(id: number, scenario: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/risk-scenarios/${id}`, scenario);
  }

  deleteRiskScenario(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/risk-scenarios/${id}`);
  }

  // Threats
  getAllThreats(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/threats`).pipe(
      catchError(error => {
        console.warn('Error fetching threats from API, using mock data:', error);
        if (this.useMockData) {
          return of(this.getMockThreats());
        }
        throw error;
      })
    );
  }

  getThreatById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/threats/${id}`);
  }

  createThreat(threat: any): Observable<any> {
    // Convert threat data to match backend expectations
    const backendThreat = this.prepareThreatForBackend(threat);
    return this.http.post<any>(`${this.apiUrl}/threats`, backendThreat).pipe(
      catchError(error => {
        console.warn('Error creating threat, using mock data:', error);
        if (this.useMockData) {
          // Generate a mock threat with ID
          const mockThreat = {
            ...backendThreat,
            id: Math.floor(Math.random() * 1000) + 1,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          console.log('Created mock threat:', mockThreat);
          return of(mockThreat);
        }
        throw error;
      })
    );
  }

  updateThreat(id: number, threat: any): Observable<any> {
    // Convert threat data to match backend expectations
    const backendThreat = this.prepareThreatForBackend(threat);
    return this.http.put<any>(`${this.apiUrl}/threats/${id}`, backendThreat);
  }

  deleteThreat(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/threats/${id}`);
  }
  
  /**
   * Prepares a threat object for sending to the backend
   * @param threat The threat object to prepare
   * @returns A cleaned threat object for backend submission
   */
  prepareThreatForBackend(threat: Threat): any {
    const preparedThreat = { ...threat };
    
    // Clean sourceCategory - handle special case for intentional/deliberate and remove translation key prefixes
    if (preparedThreat.sourceCategory) {
      if (preparedThreat.sourceCategory.toLowerCase() === 'intentional' || 
          preparedThreat.sourceCategory.toLowerCase() === 'deliberate') {
        preparedThreat.sourceCategory = 'intentional';
      } else if (preparedThreat.sourceCategory.includes('SOURCE_CATEGORY_')) {
        // Remove any translation key prefix
        preparedThreat.sourceCategory = preparedThreat.sourceCategory
          .replace('THREATS.FORM.SOURCE_CATEGORY_', '')
          .toLowerCase();
      }
    }
    
    // Ensure other fields are in correct format
    if (preparedThreat.sourceType) {
      const sourceTypeValue = preparedThreat.sourceType.toLowerCase();
      preparedThreat.sourceType = (sourceTypeValue === 'human' || sourceTypeValue === 'non-human') 
        ? (sourceTypeValue as 'human' | 'non-human') 
        : 'human';
    }
    
    if (preparedThreat.likelihood) {
      const likelihoodValue = preparedThreat.likelihood.toLowerCase();
      if (['low', 'medium', 'high', 'very-high'].includes(likelihoodValue)) {
        preparedThreat.likelihood = likelihoodValue as 'low' | 'medium' | 'high' | 'very-high';
      }
    }
    
    if (preparedThreat.origin) {
      const originValue = preparedThreat.origin.toLowerCase();
      preparedThreat.origin = (originValue === 'internal' || originValue === 'external')
        ? (originValue as 'internal' | 'external')
        : 'external';
    }
    
    if (preparedThreat.status) {
      const statusValue = preparedThreat.status.toLowerCase();
      if (['active', 'mitigated', 'accepted'].includes(statusValue)) {
        preparedThreat.status = statusValue as 'active' | 'mitigated' | 'accepted';
      }
    }
    
    // Ensure assets are in correct format (at least have id)
    if (preparedThreat.assets && Array.isArray(preparedThreat.assets)) {
      preparedThreat.assets = preparedThreat.assets
        .filter(asset => asset && asset.id)
        .map(asset => ({ id: asset.id, name: asset.name }));
    }
    
    return preparedThreat;
  }

  // Vulnerabilities
  getAllVulnerabilities(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/vulnerabilities`).pipe(
      catchError(error => {
        console.warn('Error fetching vulnerabilities from API, using mock data:', error);
        if (this.useMockData) {
          return of(this.getMockVulnerabilities());
        }
        throw error;
      })
    );
  }

  getVulnerabilityById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/vulnerabilities/${id}`);
  }

  createVulnerability(vulnerability: any): Observable<any> {
    // Create payload matching the backend DTO
    const payload: {
      name: string;
      description: string;
      cveId: string | null;
      severity: string;
      status: string;
      recommendation: string | null;
      assetIds?: number[];
    } = { 
      name: vulnerability.name,
      description: vulnerability.description,
      cveId: vulnerability.cveId || null,
      severity: vulnerability.severity || 'medium',
      status: vulnerability.status || 'open',
      recommendation: vulnerability.recommendation || null
    };
    
    // Add asset IDs array if present
    if (vulnerability.assetIds && Array.isArray(vulnerability.assetIds)) {
      payload.assetIds = vulnerability.assetIds;
      console.log('Added assetIds to payload:', payload.assetIds);
    }
    
    console.log('Sending vulnerability payload to API:', payload);
    return this.http.post<any>(`${this.apiUrl}/vulnerabilities`, payload).pipe(
      catchError(error => {
        console.warn('Error creating vulnerability, using mock data:', error);
        if (this.useMockData) {
          // Generate a mock vulnerability with ID
          const mockVulnerability = {
            ...payload,
            id: Math.floor(Math.random() * 1000) + 1,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          console.log('Created mock vulnerability:', mockVulnerability);
          return of(mockVulnerability);
        }
        throw error;
      })
    );
  }

  updateVulnerability(id: number, vulnerability: any): Observable<any> {
    // Convert assetIds array to array of asset objects for the backend
    const payload = { ...vulnerability };
    
    if (payload.assetIds && Array.isArray(payload.assetIds)) {
      // Create array of asset objects from array of IDs
      payload.assets = payload.assetIds.map((id: number) => ({ id }));
      // We can keep assetIds for logging or remove it
      console.log('Converted assetIds to assets:', payload.assets);
    }
    
    return this.http.put<any>(`${this.apiUrl}/vulnerabilities/${id}`, payload);
  }

  deleteVulnerability(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/vulnerabilities/${id}`);
  }

  // Controls
  getAllControls(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/controls`);
  }

  getControlById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/controls/${id}`);
  }

  createControl(control: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/controls`, control);
  }

  updateControl(id: number, control: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/controls/${id}`, control);
  }

  deleteControl(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/controls/${id}`);
  }

  // Assets Dashboard APIs
  getAssetChangeStatistics(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/assets/change-statistics`);
  }

  getRecentlyModifiedAssets(days: number = 30): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/assets/recently-modified?days=${days}`);
  }

  getCriticalAssetsRequiringAttention(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/assets/critical-attention`);
  }

  getAverageCiaRatings(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/assets/avg-cia-ratings`);
  }

  getRiskDistributionByType(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/assets/risk-by-type`);
  }

  // Risk management methods
  getAllRisks(): Observable<Risk[]> {
    console.log('API Service - Getting all risks');
    return this.http.get<Risk[]>(`${this.apiUrl}/risks`).pipe(
      catchError(error => {
        console.warn('Error fetching risks from API, using mock data:', error);
        if (this.useMockData) {
          // Return mock risks
          return of(this.getMockRisks());
        }
        throw error;
      })
    );
  }

  getRiskById(id: number): Observable<Risk> {
    console.log(`API Service - Getting risk with ID ${id}`);
    return this.http.get<Risk>(`${this.apiUrl}/risks/${id}`);
  }

  /**
   * Creates a new risk with mandatory asset association
   */
  createRisk(risk: any, ownerId: number, assetIds: number[]): Observable<Risk> {
    console.log('Creating risk with API:', { risk, ownerId, assetIds });
    
    // Validate asset IDs
    if (!assetIds || assetIds.length === 0) {
      console.error('Asset IDs are required for risk creation');
      throw new Error('At least one asset must be associated with a risk');
    }
    
    // Prepare the payload
    const payload = {
      ...risk,
      ownerId: ownerId,
      assetIds: assetIds
    };
    
    return this.http.post<Risk>(`${this.apiUrl}/risks`, payload).pipe(
      catchError(error => {
        console.warn('Error creating risk with API, using mock data:', error);
        if (this.useMockData) {
          const mockRisk = this.createMockRisk(risk, assetIds);
          console.log('Created mock risk:', mockRisk);
          return of(mockRisk);
        }
        throw error;
      })
    );
  }

  /**
   * Updates an existing risk, maintaining asset association
   */
  updateRisk(id: number, risk: any, assetIds: number[]): Observable<Risk> {
    console.log('Updating risk with API:', { id, risk, assetIds });
    
    // Validate asset IDs
    if (!assetIds || assetIds.length === 0) {
      console.error('Asset IDs are required for risk update');
      throw new Error('At least one asset must be associated with a risk');
    }
    
    // Prepare the payload
    const payload = {
      ...risk,
      assetIds: assetIds
    };
    
    return this.http.put<Risk>(`${this.apiUrl}/risks/${id}`, payload).pipe(
      catchError(error => {
        console.warn('Error updating risk with API, using mock data:', error);
        if (this.useMockData) {
          const mockRisk = {
            ...payload,
            id: id,
            lastUpdated: new Date().toISOString()
          };
          console.log('Updated mock risk:', mockRisk);
          return of(mockRisk as Risk);
        }
        throw error;
      })
    );
  }

  /**
   * Helper method to create a mock risk for testing
   */
  private createMockRisk(risk: any, assetIds: number[]): Risk {
    // Generate mock assets based on the IDs
    const mockAssets = assetIds.map(id => ({
      id: id,
      name: `Asset ${id}`,
      type: AssetType.APPLICATION,
      category: 'Test Category',
      confidentiality: 2,
      integrity: 2,
      availability: 2
    }));
    
    return {
      ...risk,
      id: Math.floor(Math.random() * 1000) + 1,
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
      assets: mockAssets
    } as Risk;
  }

  // Debug method to create a test risk
  createTestRisk(): Observable<Risk> {
    console.log('API Service - Creating test risk');
    return this.http.get<Risk>(`${this.apiUrl}/risks/create-test-risk`).pipe(
      catchError(error => {
        console.warn('Error creating test risk via API, details:', error);
        console.warn('Error status:', error.status);
        console.warn('Error message:', error.message);
        
        // Create a mock test risk
        const mockRisk: Risk = {
          id: Math.floor(Math.random() * 1000) + 1,
          name: 'Test Risk',
          description: 'This is a test risk created when API is unavailable',
          severity: SeverityLevel.NOTABLE,
          frequency: FrequencyLevel.POSSIBLE,
          status: RiskStatus.OPEN,
          category: RiskCategory.OPERATIONAL,
          riskLevel: 2,
          ownerId: 1,
          riskOwner: 'Test User',
          department: 'IT',
          createdAt: new Date(),
          lastUpdated: new Date(),
          assetType: AssetType.EQUIPEMENTS
        };
        return of(mockRisk);
      })
    );
  }

  deleteRisk(id: number): Observable<void> {
    console.log(`API Service - Deleting risk with ID ${id}`);
    return this.http.delete<void>(`${this.apiUrl}/risks/${id}`);
  }

  updateRiskStatus(id: number, status: string, justification?: string): Observable<Risk> {
    console.log(`API Service - Updating status for risk with ID ${id} to ${status}`);
    
    // Build query parameters
    let params = new HttpParams().set('status', status);
    if (justification) {
      params = params.append('justification', justification);
    }
    
    return this.http.patch<Risk>(`${this.apiUrl}/risks/${id}/status`, {}, { params });
  }

  getCriticalRisks(): Observable<Risk[]> {
    console.log('API Service - Getting critical risks');
    return this.http.get<Risk[]>(`${this.apiUrl}/risks/critical`);
  }

  getRisksRequiringAttention(): Observable<Risk[]> {
    console.log('API Service - Getting risks requiring attention');
    return this.http.get<Risk[]>(`${this.apiUrl}/risks/requiring-attention`);
  }

  getRiskStatistics(): Observable<any> {
    console.log('API Service - Getting risk statistics');
    return this.http.get<any>(`${this.apiUrl}/risks/statistics`);
  }
  
  /**
   * Estimate financial impact for a risk scenario
   */
  estimateRiskImpact(riskId: number, scenarioData: any): Observable<any> {
    console.log(`API Service - Estimating impact for risk ID ${riskId}`, scenarioData);
    return this.http.post<any>(`${this.apiUrl}/risks/${riskId}/estimate-impact`, scenarioData).pipe(
      catchError(error => {
        console.warn(`Error estimating impact for risk ${riskId} from API:`, error);
        // Return a mock prediction for demonstration
        const mockPrediction = {
          expectedLoss: Math.floor(Math.random() * 10000) + 1000,
          var95: Math.floor(Math.random() * 15000) + 2000,
          var99: Math.floor(Math.random() * 20000) + 3000,
          expectedShortfall: Math.floor(Math.random() * 12000) + 1500,
          confidenceLevel: 85,
          simulationCount: 0,
          timeHorizonDays: 365,
          predictionDate: new Date().toISOString(),
          nextReviewDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
          modelVersion: "scenario-estimate-1.0"
        };
        return of(mockPrediction);
      })
    );
  }
  
  // Risk Evaluation methods
  getAllRisksForEvaluation(): Observable<RiskEvaluation[]> {
    console.log('API Service - Getting all risks for evaluation');
    return this.http.get<RiskEvaluation[]>(`${this.apiUrl}/risk-evaluations`).pipe(
      catchError(error => {
        console.warn('Error fetching risk evaluations from API, using mock data:', error);
        if (this.useMockData) {
          return of(this.getMockRisksForEvaluation());
        }
        throw error;
      })
    );
  }

  getRiskForEvaluation(riskId: number): Observable<RiskEvaluation> {
    console.log(`API Service - Getting risk evaluation for risk ID ${riskId}`);
    return this.http.get<RiskEvaluation>(`${this.apiUrl}/risk-evaluations/${riskId}`).pipe(
      catchError(error => {
        console.warn(`Error fetching risk evaluation for risk ${riskId} from API, using mock data:`, error);
        if (this.useMockData) {
          const mockRisks = this.getMockRisksForEvaluation();
          const mockRisk = mockRisks.find(r => r.riskId === riskId);
          if (mockRisk) {
            return of(mockRisk);
          }
        }
        throw error;
      })
    );
  }

  updateRiskEvaluation(riskId: number, evaluation: RiskEvaluation): Observable<RiskEvaluation> {
    console.log(`API Service - Updating risk evaluation for risk ID ${riskId}`, evaluation);
    return this.http.put<RiskEvaluation>(`${this.apiUrl}/risk-evaluations/${riskId}`, evaluation).pipe(
      catchError(error => {
        console.warn(`Error updating risk evaluation for risk ${riskId} from API, using mock data:`, error);
        if (this.useMockData) {
          const updatedEvaluation = { ...evaluation, evaluationDate: new Date() };
          return of(updatedEvaluation as RiskEvaluation);
        }
        throw error;
      })
    );
  }

  getEvaluationHistoryForRisk(riskId: number): Observable<RiskEvaluationHistory[]> {
    console.log(`API Service - Getting evaluation history for risk ID ${riskId}`);
    return this.http.get<RiskEvaluationHistory[]>(`${this.apiUrl}/risk-evaluations/${riskId}/history`).pipe(
      catchError(error => {
        console.warn(`Error fetching evaluation history for risk ${riskId} from API, using mock data:`, error);
        if (this.useMockData) {
          return of([]);
        }
        throw error;
      })
    );
  }

  getMostRecentEvaluation(riskId: number): Observable<RiskEvaluationHistory> {
    console.log(`API Service - Getting most recent evaluation for risk ID ${riskId}`);
    return this.http.get<RiskEvaluationHistory>(`${this.apiUrl}/risk-evaluations/${riskId}/latest`).pipe(
      catchError(error => {
        console.warn(`Error fetching most recent evaluation for risk ${riskId} from API, using mock data:`, error);
        if (this.useMockData) {
          return of(null as unknown as RiskEvaluationHistory);
        }
        throw error;
      })
    );
  }

  // Mock data for risk evaluations
  private getMockRisksForEvaluation(): RiskEvaluation[] {
    const mockRisks = this.getMockRisks();
    return mockRisks.map(risk => {
      return {
        riskId: risk.id!,
        riskName: risk.name,
        severity: risk.severity,
        frequency: risk.frequency,
        riskLevel: this.calculateRiskLevel(risk.severity, risk.frequency),
        status: risk.status,
        evaluationComments: '',
        evaluatedBy: '',
        evaluationDate: undefined,
        assetNames: risk.assets ? risk.assets.map((a: any) => a.name).join(', ') : '',
        department: risk.department || ''
      };
    });
  }

  // Helper method to calculate risk level (duplicated from risk.model.ts for mock data)
  private calculateRiskLevel(severity: SeverityLevel, frequency: FrequencyLevel): number {
    // Simple implementation for mock data
    const severityMap: {[key: string]: number} = {
      'MINOR': 0, 'NOTABLE': 1, 'HIGH': 2, 'VERY_HIGH': 3, 'CRITICAL': 4
    };
    
    const frequencyMap: {[key: string]: number} = {
      'RARE': 0, 'UNLIKELY': 1, 'POSSIBLE': 2, 'LIKELY': 3, 'ALMOST_CERTAIN': 4
    };
    
    const severityIndex = severityMap[severity] || 0;
    const frequencyIndex = frequencyMap[frequency] || 0;
    
    const riskLevelMatrix = [
      [1, 1, 1, 2, 2],  // RARE
      [1, 1, 2, 2, 3],  // UNLIKELY
      [1, 2, 2, 3, 4],  // POSSIBLE
      [2, 2, 3, 4, 5],  // LIKELY
      [2, 3, 4, 5, 5]   // ALMOST_CERTAIN
    ];
    
    return riskLevelMatrix[frequencyIndex][severityIndex];
  }

  // Mock data methods
  private getMockRiskScenarios(): any[] {
    return [
      {
        id: 1,
        name: 'Unauthorized Access to Customer Data',
        description: 'Risk of unauthorized access to sensitive customer data due to weak authentication',
        asset: { id: 1, name: 'Customer Database', type: 'PRIMARY' },
        threat: { id: 1, name: 'Unauthorized Access', type: 'INTENTIONAL' },
        vulnerability: { id: 1, name: 'Weak Authentication', severity: 'HIGH' },
          // Add multiple links to enable buttons in UI
        associatedAssets: [
          { id: 2, name: 'Application Server', type: 'SUPPORT' },
          { id: 4, name: 'Financial Data', type: 'PRIMARY' }
        ],
        threatIds: [1, 4],
        vulnerabilityIds: [1, 4],
        impact: 4,
        frequency: 3,
        riskValue: 12
      },
      {
        id: 2,
        name: 'Data Loss from Server Failure',
        description: 'Risk of data loss due to server hardware failure',
        asset: { id: 2, name: 'Application Server', type: 'SUPPORT' },
        threat: { id: 2, name: 'Hardware Failure', type: 'ACCIDENTAL' },
        vulnerability: { id: 2, name: 'No Redundancy', severity: 'MEDIUM' },
        // Add multiple vulnerabilities example
        vulnerabilityIds: [2, 3],
        impact: 5,
        frequency: 2,
        riskValue: 10
      },
      {
        id: 3,
        name: 'Malware Infection',
        description: 'Risk of malware infection through email attachments',
        asset: { id: 3, name: 'Employee Workstations', type: 'SUPPORT' },
        threat: { id: 3, name: 'Malware', type: 'INTENTIONAL' },
        vulnerability: { id: 3, name: 'Outdated Antivirus', severity: 'HIGH' },
        // Add multiple threats example
        threatIds: [3, 2],
        impact: 3,
        frequency: 4,
        riskValue: 12
      }
    ];
  }

  private getMockAssets(): any[] {
    return [
      {
        id: 1,
        name: 'Customer Database',
        type: 'PRIMARY',
        category: 'Data',
        description: 'Database containing customer information',
        confidentiality: 4,
        integrity: 5,
        availability: 3
      },
      {
        id: 2, 
        name: 'Application Server',
        type: 'SUPPORT',
        category: 'Hardware',
        description: 'Main application server',
        confidentiality: 3,
        integrity: 4,
        availability: 5
      },
      {
        id: 3,
        name: 'Employee Workstations',
        type: 'SUPPORT',
        category: 'Hardware',
        description: 'Employee computers and laptops',
        confidentiality: 2,
        integrity: 3,
        availability: 3
      },
      {
        id: 4,
        name: 'Financial Data',
        type: 'PRIMARY',
        category: 'Data',
        description: 'Financial records and transaction data',
        confidentiality: 5,
        integrity: 5,
        availability: 4
      }
    ];
  }

  private getMockThreats(): any[] {
    return [
      {
        id: 1,
        name: 'Unauthorized Access',
        description: 'Unauthorized access to sensitive systems or data',
        sourceCategory: 'intentional',
        sourceType: 'human',
        origin: 'external',
        likelihood: 'high',
        status: 'active'
      },
      {
        id: 2,
        name: 'Hardware Failure',
        description: 'Server or hardware component failure',
        sourceCategory: 'accidental',
        sourceType: 'non-human',
        origin: 'internal',
        likelihood: 'medium',
        status: 'active'
      },
      {
        id: 3,
        name: 'Malware',
        description: 'Malicious software affecting systems',
        sourceCategory: 'intentional',
        sourceType: 'human',
        origin: 'external',
        likelihood: 'high',
        status: 'active'
      },
      {
        id: 4,
        name: 'Data Leakage',
        description: 'Sensitive data being exposed or leaked',
        sourceCategory: 'intentional',
        sourceType: 'human',
        origin: 'internal',
        likelihood: 'medium',
        status: 'active'
      }
    ];
  }

  private getMockVulnerabilities(): any[] {
    return [
      {
        id: 1,
        name: 'Weak Authentication',
        description: 'Weak or insufficient authentication mechanisms',
        severity: 'HIGH',
        status: 'OPEN'
      },
      {
        id: 2,
        name: 'No Redundancy', 
        description: 'Lack of redundant systems or components',
        severity: 'MEDIUM',
        status: 'OPEN'
      },
      {
        id: 3,
        name: 'Outdated Antivirus',
        description: 'Outdated or missing antivirus protection', 
        severity: 'HIGH',
        status: 'OPEN'
      },
      {
        id: 4,
        name: 'Unpatched Software',
        description: 'Missing security patches on software',
        severity: 'HIGH',
        status: 'OPEN'
      }
    ];
  }

  private getMockRisks(): Risk[] {
    return [
      {
        id: 1,
        name: 'Unauthorized Data Access',
        description: 'Risk of unauthorized access to sensitive data',
        severity: SeverityLevel.HIGH,
        frequency: FrequencyLevel.POSSIBLE,
        status: RiskStatus.OPEN,
        category: RiskCategory.OPERATIONAL,
        riskLevel: 3,
        ownerId: 1,
        riskOwner: 'John Doe',
        department: 'IT Security',
        createdAt: new Date(),
        lastUpdated: new Date(),
        assetType: AssetType.EQUIPEMENTS,
        ref: 'RE001',
        categorieActif: 'Equipements | Terminaux, imprimantes, téléphones...',
        vulnerabilite: 'Absence d\'authentification à l\'impression, stockage non chiffré des fichiers imprimés',
        menaces: 'Personnes non autorisées récupérant des documents confidentiels imprimés',
        scenarioRisque: 'Risk of unauthorized access to sensitive data',
        actifPrimaire: 'PI-P103\nDI-D130',
        actifSupport: 'Imprimantes\nE3-E48',
        valeurSeverite: 3,
        frequenceRisque: 3,
        probabiliteRisque: 2,
        risqueInherent: 3,
        controleExistant: 'Existence de certains profils d\'authentification simplifiée pour l\'accès aux imprimantes',
        formalismeControle: 'Non',
        typeControle: 'Semi-automatique',
        timingControle: 'Préventif',
        tracabiliteControle: 'Non',
        conformitePrincipe4Yeux: 'Non',
        performance: 'Notable',
        risqueResiduel: 2,
        actionTraitement: 'Renforcement des contrôles de sécurité',
        risqueApresTraitement: 1
      },
      {
        id: 2,
        name: 'Data Loss',
        description: 'Risk of data loss due to hardware failure',
        severity: SeverityLevel.CRITICAL,
        frequency: FrequencyLevel.UNLIKELY,
        status: RiskStatus.IN_TREATMENT,
        category: RiskCategory.TECHNOLOGICAL,
        riskLevel: 4,
        ownerId: 1,
        riskOwner: 'Jane Smith',
        department: 'IT Operations',
        createdAt: new Date(),
        lastUpdated: new Date(),
        assetType: AssetType.APPLICATION,
        ref: 'RE002',
        categorieActif: 'Applications | Logiciels, systèmes d\'exploitation',
        vulnerabilite: 'Absence de sauvegarde régulière, infrastructure non redondante',
        menaces: 'Panne matérielle, erreur humaine, catastrophe naturelle',
        scenarioRisque: 'Risk of data loss due to hardware failure',
        actifPrimaire: 'PI-P104\nDI-D131',
        actifSupport: 'Serveurs\nE3-E49',
        valeurSeverite: 5,
        frequenceRisque: 2,
        probabiliteRisque: 3,
        risqueInherent: 4,
        controleExistant: 'Sauvegardes hebdomadaires, certains systèmes redondants',
        formalismeControle: 'Oui',
        typeControle: 'Automatique',
        timingControle: 'Détectif',
        tracabiliteControle: 'Oui',
        conformitePrincipe4Yeux: 'Non',
        performance: 'Modéré',
        risqueResiduel: 3,
        actionTraitement: 'Mise en place de sauvegardes quotidiennes et d\'une infrastructure redondante',
        risqueApresTraitement: 2
      }
    ];
  }

  // Generic HTTP methods
  post<T>(url: string, data: any): Observable<T> {
    return this.http.post<T>(`${this.apiUrl}${url}`, data);
  }

  get<T>(url: string): Observable<T> {
    return this.http.get<T>(`${this.apiUrl}${url}`);
  }

  put<T>(url: string, data: any): Observable<T> {
    return this.http.put<T>(`${this.apiUrl}${url}`, data);
  }

  delete<T>(url: string): Observable<T> {
    return this.http.delete<T>(`${this.apiUrl}${url}`);
  }
} 