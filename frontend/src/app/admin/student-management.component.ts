import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AdminUserItem } from '../core/models/api.models';
import { AdminService } from '../core/services/admin.service';
import { AuthService } from '../core/services/auth.service';
import { NotificationService } from '../core/services/notification.service';

@Component({
  selector: 'app-student-management',
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <div class="container py-4">
      <div class="mb-4">
        <h2 class="section-header-title mb-1">Student &amp; User Management</h2>
        <p class="small text-muted mb-0">
          Inspect registered students, profile readiness, prediction counts, and account status.
        </p>
      </div>

      <div class="admit-card p-3 mb-4">
        <div class="row g-2">
          <div class="col-md-6">
            <input
              type="text"
              class="form-control"
              placeholder="Search by name or email..."
              [(ngModel)]="searchTerm"
              (keyup.enter)="loadUsers()"
            />
          </div>
          <div class="col-md-3">
            <select class="form-select" [(ngModel)]="roleFilter" (change)="loadUsers()">
              <option value="">All Roles</option>
              <option value="student">Students Only</option>
              <option value="admin">Admins Only</option>
            </select>
          </div>
          <div class="col-md-3 d-grid">
            <button type="button" class="btn btn-royal" (click)="loadUsers()">Filter</button>
          </div>
        </div>
      </div>

      <div class="admit-card p-0 overflow-hidden">
        @if (loading()) {
          <div class="text-center py-5"><div class="spinner-border text-royal"></div></div>
        } @else {
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Profile</th>
                  <th>Predictions</th>
                  <th>Saved</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th class="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                @for (u of users(); track u.id) {
                  <tr>
                    <td>{{ u.id }}</td>
                    <td class="fw-semibold text-navy">{{ u.full_name }}</td>
                    <td class="small">{{ u.email }}</td>
                    <td>
                      <span class="badge" [class.bg-warning]="u.role === 'admin'" [class.text-dark]="u.role === 'admin'" [class.badge-soft-royal]="u.role === 'student'">
                        {{ u.role }}
                      </span>
                    </td>
                    <td>{{ u.profile_complete ? 'Complete' : 'Incomplete' }}</td>
                    <td>{{ u.predictions_count }}</td>
                    <td>{{ u.saved_colleges_count }}</td>
                    <td>
                      <span class="badge" [class.badge-soft-success]="u.is_active" [class.badge-soft-danger]="!u.is_active">
                        {{ u.is_active ? 'Active' : 'Inactive' }}
                      </span>
                    </td>
                    <td class="small text-muted">{{ u.created_at | date: 'mediumDate' }}</td>
                    <td class="text-end">
                      @if (u.id !== auth.currentUser()?.id) {
                        <button
                          type="button"
                          class="btn btn-sm"
                          [class.btn-outline-danger]="u.is_active"
                          [class.btn-outline-success]="!u.is_active"
                          (click)="toggleStatus(u)"
                        >
                          {{ u.is_active ? 'Deactivate' : 'Activate' }}
                        </button>
                      } @else {
                        <span class="small text-muted">Current</span>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>
  `,
})
export class StudentManagementComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly adminService = inject(AdminService);
  private readonly notify = inject(NotificationService);

  readonly loading = signal(true);
  readonly users = signal<AdminUserItem[]>([]);

  searchTerm = '';
  roleFilter = '';

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading.set(true);
    this.adminService
      .getUsers({
        role: this.roleFilter || undefined,
        search: this.searchTerm || undefined,
      })
      .subscribe({
        next: (rows) => {
          this.users.set(rows);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.notify.error('Failed to load users.');
        },
      });
  }

  toggleStatus(u: AdminUserItem): void {
    this.adminService.toggleUserStatus(u.id, !u.is_active).subscribe({
      next: (res) => {
        u.is_active = res.is_active;
        this.notify.success(`Updated status for ${u.full_name}.`);
      },
      error: (err) => this.notify.error(err?.error?.detail || 'Could not update status.'),
    });
  }
}
