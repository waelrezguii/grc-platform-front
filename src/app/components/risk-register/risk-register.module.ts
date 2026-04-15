import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { RiskRegisterComponent } from './risk-register.component';

@NgModule({
  declarations: [RiskRegisterComponent],
  imports: [
    CommonModule,
    TranslateModule,
    RouterModule.forChild([
      { path: '', component: RiskRegisterComponent }
    ])
  ]
})
export class RiskRegisterModule {}