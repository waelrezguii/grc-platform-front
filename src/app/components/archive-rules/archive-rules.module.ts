import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ArchiveRulesComponent } from './archive-rules.component';
import { authGuard } from '../../core/guards/auth.guard';

@NgModule({
  declarations: [ArchiveRulesComponent],
  imports: [
    CommonModule,
    RouterModule.forChild([{ path: '', component: ArchiveRulesComponent, canActivate: [authGuard] }])
  ]
})
export class ArchiveRulesModule {}
