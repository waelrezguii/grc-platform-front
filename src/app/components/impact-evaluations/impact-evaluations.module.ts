import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ImpactEvaluationsComponent } from './impact-evaluations.component';
import { authGuard } from '../../core/guards/auth.guard';
import { roleGuard } from '../../core/guards/role.guard';

@NgModule({
  declarations: [ImpactEvaluationsComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule.forChild([{
      path: '',
      component: ImpactEvaluationsComponent,
      canActivate: [authGuard, roleGuard('MANAGER', 'SUPER_ADMIN')]
    }])
  ]
})
export class ImpactEvaluationsModule {}
