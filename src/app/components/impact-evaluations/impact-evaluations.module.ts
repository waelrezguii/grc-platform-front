import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ImpactEvaluationsComponent } from './impact-evaluations.component';
import { authGuard } from '../../core/guards/auth.guard';

@NgModule({
  declarations: [ImpactEvaluationsComponent],
  imports: [
    CommonModule,
    RouterModule.forChild([{ path: '', component: ImpactEvaluationsComponent, canActivate: [authGuard] }])
  ]
})
export class ImpactEvaluationsModule {}
