import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ArchiveRulesComponent } from './archive-rules.component';
import { authGuard } from '../../core/guards/auth.guard';
import { roleGuard } from '../../core/guards/role.guard';

@NgModule({
  declarations: [ArchiveRulesComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule.forChild([{
      path: '',
      component: ArchiveRulesComponent,
      canActivate: [authGuard, roleGuard('SUPER_ADMIN')]
    }])
  ]
})
export class ArchiveRulesModule {}
