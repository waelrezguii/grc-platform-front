import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService } from '../../core/services/user.service';
import { UserResponse } from '../../core/models/user.model';

@Component({
  selector: 'app-user-management',
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss']
})
export class UserManagementComponent implements OnInit {

  users: UserResponse[] = [];
  loading = false;
  error = '';
  success = '';

  showCreateModal = false;
  showEditModal = false;

  createForm: FormGroup;
  editForm: FormGroup;

  selectedUser: UserResponse | null = null;

  availableRoles = ['ADMIN', 'ANALYST', 'SECURITY_REFERENT', 'AUDITOR', 'RISK_MANAGER'];
  allowedDomain = '@stb.com';

  constructor(private userService: UserService, private fb: FormBuilder) {
    this.createForm = this.fb.group({
      firstname:      ['', Validators.required],
      lastname:       ['', Validators.required],
      email:          ['', [Validators.required, Validators.email, this.domainValidator.bind(this)]],
      role:           ['', Validators.required],
      phoneNumber:    [''],
      organisationId: [''],
      gradeId:        ['']
    });

    this.editForm = this.fb.group({
      email:       ['', Validators.required],
      firstname:   [''],
      lastname:    [''],
      phoneNumber: [''],
      role:        [''],
      gradeId:     ['']
    });
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  domainValidator(control: any) {
    if (control.value && !control.value.toLowerCase().endsWith(this.allowedDomain)) {
      return { invalidDomain: true };
    }
    return null;
  }

  loadUsers(): void {
    this.loading = true;
    this.userService.getAll().subscribe({
      next: (data) => { this.users = data; this.loading = false; },
      error: (err) => { this.error = err.error?.message || 'Failed to load users'; this.loading = false; }
    });
  }

  openCreateModal(): void {
    this.createForm.reset();
    this.showCreateModal = true;
    this.error = '';
    this.success = '';
  }

  closeCreateModal(): void {
    this.showCreateModal = false;
  }

  submitCreate(): void {
    if (this.createForm.invalid) { this.createForm.markAllAsTouched(); return; }
    this.loading = true;
    this.userService.create(this.createForm.value).subscribe({
      next: () => {
        this.success = 'User created. A welcome email with a temporary password has been sent.';
        this.showCreateModal = false;
        this.loadUsers();
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to create user';
        this.loading = false;
      }
    });
  }

  openEditModal(user: UserResponse): void {
    this.selectedUser = user;
    this.editForm.patchValue({
      email:       user.email,
      firstname:   user.firstname,
      lastname:    user.lastname,
      phoneNumber: user.phoneNumber,
      role:        user.role
    });
    this.showEditModal = true;
    this.error = '';
    this.success = '';
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.selectedUser = null;
  }

  submitEdit(): void {
    if (this.editForm.invalid) return;
    this.loading = true;
    this.userService.update(this.editForm.value).subscribe({
      next: () => {
        this.success = 'User updated successfully.';
        this.showEditModal = false;
        this.loadUsers();
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to update user';
        this.loading = false;
      }
    });
  }

  toggleStatus(user: UserResponse): void {
    this.userService.toggleStatus(user.id, !user.isActive).subscribe({
      next: (updated) => {
        const idx = this.users.findIndex(u => u.id === user.id);
        if (idx !== -1) this.users[idx] = updated;
        this.success = `User ${updated.isActive ? 'activated' : 'deactivated'} successfully.`;
      },
      error: (err) => { this.error = err.error?.message || 'Failed to update status'; }
    });
  }

  deleteUser(user: UserResponse): void {
    if (!confirm(`Delete user ${user.firstname} ${user.lastname} (${user.email})?`)) return;
    this.userService.delete(user.id).subscribe({
      next: () => {
        this.users = this.users.filter(u => u.id !== user.id);
        this.success = 'User deleted successfully.';
      },
      error: (err) => { this.error = err.error?.message || 'Failed to delete user'; }
    });
  }

  clearMessages(): void {
    this.error = '';
    this.success = '';
  }
}
