import { createAction, props } from '@ngrx/store';
import { Risk } from '../../core/models/risk.model';

export const loadRisks = createAction(
  '[Risk] Load Risks'
);

export const loadRisksSuccess = createAction(
  '[Risk] Load Risks Success',
  props<{ risks: Risk[] }>()
);

export const loadRisksFailure = createAction(
  '[Risk] Load Risks Failure',
  props<{ error: any }>()
);

export const createRisk = createAction(
  '[Risk] Create Risk',
  props<{ risk: Risk }>()
);

export const createRiskSuccess = createAction(
  '[Risk] Create Risk Success',
  props<{ risk: Risk }>()
);

export const createRiskFailure = createAction(
  '[Risk] Create Risk Failure',
  props<{ error: any }>()
);

export const updateRisk = createAction(
  '[Risk] Update Risk',
  props<{ id: number, risk: Risk }>()
);

export const updateRiskSuccess = createAction(
  '[Risk] Update Risk Success',
  props<{ risk: Risk }>()
);

export const updateRiskFailure = createAction(
  '[Risk] Update Risk Failure',
  props<{ error: any }>()
);

export const deleteRisk = createAction(
  '[Risk] Delete Risk',
  props<{ id: number }>()
);

export const deleteRiskSuccess = createAction(
  '[Risk] Delete Risk Success',
  props<{ id: number }>()
);

export const deleteRiskFailure = createAction(
  '[Risk] Delete Risk Failure',
  props<{ error: any }>()
);

export const setStatusFilter = createAction(
  '[Risk] Set Status Filter',
  props<{ status: string }>()
);

export const setRiskLevelFilter = createAction(
  '[Risk] Set Risk Level Filter',
  props<{ level: number | 'ALL' }>()
);

export const updateRiskStatus = createAction(
  '[Risk] Update Risk Status',
  props<{ id: number, status: string, justification?: string }>()
);

export const updateRiskStatusSuccess = createAction(
  '[Risk] Update Risk Status Success',
  props<{ risk: Risk }>()
);

export const updateRiskStatusFailure = createAction(
  '[Risk] Update Risk Status Failure',
  props<{ error: any }>()
); 