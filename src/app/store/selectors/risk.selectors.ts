import { createFeatureSelector, createSelector } from '@ngrx/store';
import { RiskState, selectAll, selectEntities } from '../app.state';

export const selectRiskState = createFeatureSelector<RiskState>('risks');

export const selectAllRisks = createSelector(
  selectRiskState,
  state => selectAll(state)
);

export const selectRiskEntities = createSelector(
  selectRiskState,
  state => selectEntities(state)
);

export const selectRiskById = (id: number) => createSelector(
  selectRiskEntities,
  (entities) => entities[id]
);

export const selectRisksLoading = createSelector(
  selectRiskState,
  (state) => state.loading
);

export const selectRisksError = createSelector(
  selectRiskState,
  (state) => state.error
);

export const selectStatusFilter = createSelector(
  selectRiskState,
  (state) => state.statusFilter
);

export const selectRiskLevelFilter = createSelector(
  selectRiskState,
  (state) => state.riskLevelFilter
);

// Filtered risks based on current filters
export const selectFilteredRisks = createSelector(
  selectAllRisks,
  selectStatusFilter,
  selectRiskLevelFilter,
  (risks, statusFilter, riskLevelFilter) => {
    let filteredRisks = [...risks];
    
    // Apply status filter
    if (statusFilter !== 'ALL') {
      filteredRisks = filteredRisks.filter(risk => risk.status === statusFilter);
    }
    
    // Apply risk level filter
    if (riskLevelFilter !== 'ALL') {
      filteredRisks = filteredRisks.filter(risk => 
        risk.riskLevel === riskLevelFilter
      );
    }
    
    return filteredRisks;
  }
);

// Statistical selectors
export const selectOpenRisks = createSelector(
  selectAllRisks,
  (risks) => risks.filter(risk => risk.status === 'OPEN').length
);

export const selectAcceptedRisks = createSelector(
  selectAllRisks,
  (risks) => risks.filter(risk => risk.status === 'ACCEPTED').length
);

export const selectMitigatedRisks = createSelector(
  selectAllRisks,
  (risks) => risks.filter(risk => risk.status === 'MITIGATED').length
);

export const selectHighRisks = createSelector(
  selectAllRisks,
  (risks) => risks.filter(risk => (risk.riskLevel || 0) >= 4).length
); 