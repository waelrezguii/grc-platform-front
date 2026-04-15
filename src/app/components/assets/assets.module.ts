import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { AssetsComponent } from './assets.component';

@NgModule({
  declarations: [AssetsComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule.forChild([
      { path: '', component: AssetsComponent }
    ]),
    TranslateModule
  ]
})
export class AssetsModule {}