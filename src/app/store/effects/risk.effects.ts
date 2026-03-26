import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { RiskService } from '../../core/services/risk.service';
import * as RiskActions from '../actions/risk.actions';
import { Risk, RiskStatus } from '../../core/models/risk.model';

@Injectable()
export class RiskEffects {
  constructor(
    private actions$: Actions,
    private riskService: RiskService
  ) {}

  loadRisks$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RiskActions.loadRisks),
      switchMap(() =>
        this.riskService.loadAllRisks().pipe(
          map((risks: Risk[]) => RiskActions.loadRisksSuccess({ risks })),
          catchError(error => of(RiskActions.loadRisksFailure({ error })))
        )
      )
    )
  );

  createRisk$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RiskActions.createRisk),
      switchMap(({ risk }) =>
        this.riskService.create(risk).pipe(
          map((newRisk: Risk) => RiskActions.createRiskSuccess({ risk: newRisk })),
          catchError(error => of(RiskActions.createRiskFailure({ error })))
        )
      )
    )
  );

  updateRisk$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RiskActions.updateRisk),
      switchMap(({ id, risk }) =>
        this.riskService.update(id, risk).pipe(
          map((updatedRisk: Risk) => RiskActions.updateRiskSuccess({ risk: updatedRisk })),
          catchError(error => of(RiskActions.updateRiskFailure({ error })))
        )
      )
    )
  );

  deleteRisk$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RiskActions.deleteRisk),
      switchMap(({ id }) =>
        this.riskService.deleteRisk(id).pipe(
          map(() => RiskActions.deleteRiskSuccess({ id })),
          catchError(error => of(RiskActions.deleteRiskFailure({ error })))
        )
      )
    )
  );

  updateRiskStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(RiskActions.updateRiskStatus),
      switchMap(({ id, status, justification }) =>
        this.riskService.updateRiskStatus(id, status as RiskStatus).pipe(
          map(updatedRisk => RiskActions.updateRiskStatusSuccess({ risk: updatedRisk })),
          catchError(error => of(RiskActions.updateRiskStatusFailure({ error })))
        )
      )
    )
  );
} 