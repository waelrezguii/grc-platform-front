import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ScannersComponent } from './scanners.component';

@NgModule({
  declarations: [ScannersComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule.forChild([{ path: '', component: ScannersComponent }])
  ]
})
export class ScannersModule {}
