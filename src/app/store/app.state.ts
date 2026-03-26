import { ActionReducerMap, MetaReducer } from '@ngrx/store';
import { environment } from '../../environments/environment';

// Temporary placeholder for risk state since the reducer is missing
export interface RiskState {
  entities: { [id: number]: any };
  ids: number[];
  loading: boolean;
  error: string | null;
  statusFilter: string;
  riskLevelFilter: string;
}

export interface AppState {
  risks: RiskState;
  // Add other state slices here as needed (assets, threats, vulnerabilities, etc.)
}

// Placeholder reducer function
export function riskReducer(state: RiskState = {
  entities: {},
  ids: [],
  loading: false,
  error: null,
  statusFilter: 'ALL',
  riskLevelFilter: 'ALL'
}, action: any): RiskState {
  return state;
}

export const reducers: ActionReducerMap<AppState> = {
  risks: riskReducer,
  // Add other reducers here
};

// Helper functions for selectors
export const selectAll = (state: RiskState) => {
  return state.ids.map(id => state.entities[id]);
};

export const selectEntities = (state: RiskState) => state.entities;

export const metaReducers: MetaReducer<AppState>[] = !environment.production 
  ? [] 
  : []; 