import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { VulnerabilitiesComponent } from './vulnerabilities.component';

@NgModule({
  declarations: [VulnerabilitiesComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule.forChild([
      { path: '', component: VulnerabilitiesComponent }
    ])
  ]
})
export class VulnerabilitiesModule {}