import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ThreatWatchComponent } from './threat-watch.component';

@NgModule({
  declarations: [ThreatWatchComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,          // needed for [(ngModel)] in the threat picker
    RouterModule.forChild([{ path: '', component: ThreatWatchComponent }])
  ]
})
export class ThreatWatchModule {}
