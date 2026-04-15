import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { RiskScenariosComponent } from './risk-scenarios.component';

@NgModule({
  declarations: [RiskScenariosComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    RouterModule.forChild([
      { path: '', component: RiskScenariosComponent }
    ])
  ]
})
export class RiskScenariosModule {}