import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { VulnerabilitiesComponent } from './vulnerabilities.component';

@NgModule({
  declarations: [VulnerabilitiesComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule.forChild([
      { path: '', component: VulnerabilitiesComponent }
    ]),
    TranslateModule
  ]
})
export class VulnerabilitiesModule {}