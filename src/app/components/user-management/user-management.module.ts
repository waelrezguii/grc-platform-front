import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { UserManagementComponent } from './user-management.component';
import { authGuard } from '../../core/guards/auth.guard';

@NgModule({
  declarations: [UserManagementComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    TranslateModule,
    RouterModule.forChild([{ path: '', component: UserManagementComponent, canActivate: [authGuard] }])
  ]
})
export class UserManagementModule {}
