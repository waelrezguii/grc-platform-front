import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { AssessmentsComponent } from './assessments.component';

@NgModule({
  declarations: [AssessmentsComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    RouterModule.forChild([
      { path: '', component: AssessmentsComponent }
    ])
  ]
})
export class AssessmentsModule {}