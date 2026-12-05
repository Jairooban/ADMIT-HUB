import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { AdminDashboard } from '../core/models/api.models';
import { AdminService } from '../core/services/admin.service';
import { NotificationService } from '../core/services/notification.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink, DecimalPipe, DatePipe],
  template: `
    <div class="container py-4">
      <div class="admit-card bg-navy text-white p-4 mb-4 border-0">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <span class="badge bg-warning text-dark mb-2">Administrator Console</span>
            <h2 class="fw-bold mb-1">ADMIT HUB Platform Overview</h2>
            <p class="small text-white-50 mb-0">
              Monitor student registrations, ML prediction activity, and university recommendation data.
            </p>
          </div>
          <div class="d-flex gap-2">
            <a routerLink="/admin/colleges" class="btn btn-royal btn-sm">Manage Colleges</a>
            <a routerLink="/admin/analytics" class="btn btn-outline-light btn-sm">View Analytics</a>
          </div>
        </div>
      </div>

      @if (loading()) {
        <div class="text-center py-5"><div class="spinner-border text-royal"></div></div>
      } @else if (data(); as d) {
        <div class="row g-3 mb-4">
          <div class="col-sm-6 col-lg-3">
            <div class="admit-card p-3 h-100">
              <div class="small text-muted">Total Users</div>
              <div class="fs-3 fw-bold text-navy">{{ d.total_users }}</div>
              <div class="small text-muted">{{ d.total_students }} students • {{ d.total_admins }} admins</div>
            </div>
          </div>
          <div class="col-sm-6 col-lg-3">
            <div class="admit-card p-3 h-100">
              <div class="small text-muted">Total Predictions</div>
              <div class="fs-3 fw-bold text-royal">{{ d.total_predictions }}</div>
              <div class="small text-muted">
                Avg est.:
                {{ d.average_predicted_probability !== null ? (d.average_predicted_probability * 100 | number: '1.1-1') + '%' : '—' }}
              </div>
            </div>
          </div>
          <div class="col-sm-6 col-lg-3">
            <div class="admit-card p-3 h-100">
              <div class="small text-muted">College Records</div>
              <div class="fs-3 fw-bold text-navy">{{ d.total_colleges }}</div>
              <div class="small text-muted">{{ d.verified_colleges_count }} verified records</div>
            </div>
          </div>
          <div class="col-sm-6 col-lg-3">
            <div class="admit-card p-3 h-100">
              <div class="small text-muted">Saved Bookmarks</div>
              <div class="fs-3 fw-bold text-navy">{{ d.total_saved_colleges }}</div>
              <div class="small text-muted">Across all students</div>
            </div>
          </div>
        </div>

        <div class="admit-card p-4">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold text-navy mb-0">Recent Registered Users</h5>
            <a routerLink="/admin/students" class="btn btn-outline-royal btn-sm">Manage All Users</a>
          </div>
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Profile</th>
                  <th>Predictions</th>
                  <th>Status</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                @for (u of d.recent_users; track u.id) {
                  <tr>
                    <td class="fw-semibold text-navy">{{ u.full_name }}</td>
                    <td class="small">{{ u.email }}</td>
                    <td>
                      <span class="badge" [class.bg-warning]="u.role === 'admin'" [class.text-dark]="u.role === 'admin'" [class.badge-soft-royal]="u.role === 'student'">
                        {{ u.role }}
                      </span>
                    </td>
                    <td>{{ u.profile_complete ? 'Complete' : 'Incomplete' }}</td>
                    <td>{{ u.predictions_count }}</td>
                    <td>
                      <span class="badge" [class.badge-soft-success]="u.is_active" [class.badge-soft-danger]="!u.is_active">
                        {{ u.is_active ? 'Active' : 'Inactive' }}
                      </span>
                    </td>
                    <td class="small text-muted">{{ u.created_at | date: 'mediumDate' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
  `,
})
export class AdminDashboardComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  private readonly notify = inject(NotificationService);

  readonly loading = signal(true);
  readonly data = signal<AdminDashboard | null>(null);

  ngOnInit(): void {
    this.adminService.getDashboard().subscribe({
      next: (res) => {
        this.data.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.notify.error(err?.error?.detail || 'Failed to load admin dashboard.');
      },
    });
  }
}
