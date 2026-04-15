import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { GovernanceComponent } from './governance.component';

@NgModule({
  declarations: [GovernanceComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule.forChild([
      { path: '', component: GovernanceComponent }
    ]),
    TranslateModule
  ]
})
export class GovernanceModule {}