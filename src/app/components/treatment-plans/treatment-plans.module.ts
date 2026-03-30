import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TreatmentPlansComponent } from './treatment-plans.component';

@NgModule({
  declarations: [TreatmentPlansComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule.forChild([
      { path: '', component: TreatmentPlansComponent }
    ])
  ]
})
export class TreatmentPlansModule {}