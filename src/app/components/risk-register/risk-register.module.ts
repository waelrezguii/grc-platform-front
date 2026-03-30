import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { RiskRegisterComponent } from './risk-register.component';

@NgModule({
  declarations: [RiskRegisterComponent],
  imports: [
    CommonModule,
    RouterModule.forChild([
      { path: '', component: RiskRegisterComponent }
    ])
  ]
})
export class RiskRegisterModule {}