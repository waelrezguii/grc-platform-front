import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ControlsComponent } from './controls.component';

@NgModule({
  declarations: [ControlsComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule.forChild([
      { path: '', component: ControlsComponent }
    ])
  ]
})
export class ControlsModule {}