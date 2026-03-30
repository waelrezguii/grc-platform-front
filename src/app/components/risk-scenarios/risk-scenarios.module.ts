import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { RiskScenariosComponent } from './risk-scenarios.component';

@NgModule({
  declarations: [RiskScenariosComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule.forChild([
      { path: '', component: RiskScenariosComponent }
    ])
  ]
})
export class RiskScenariosModule {}