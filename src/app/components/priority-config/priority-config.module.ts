import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { PriorityConfigComponent } from './priority-config.component';
import { authGuard } from '../../core/guards/auth.guard';

@NgModule({
  declarations: [PriorityConfigComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule.forChild([{ path: '', component: PriorityConfigComponent, canActivate: [authGuard] }])
  ]
})
export class PriorityConfigModule {}
