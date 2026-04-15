import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ComplianceComponent } from './compliance.component';

@NgModule({
  declarations: [ComplianceComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule.forChild([
      { path: '', component: ComplianceComponent }
    ]),
    TranslateModule
  ]
})
export class ComplianceModule {}