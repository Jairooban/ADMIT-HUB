import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-navy sticky-top shadow-sm">
      <div class="container">
        <a class="navbar-brand d-flex align-items-center gap-2 fw-bold" routerLink="/">
          <span
            class="d-inline-flex align-items-center justify-content-center rounded-3 bg-white text-royal"
            style="width: 34px; height: 34px"
          >
            <i class="bi bi-mortarboard-fill"></i>
          </span>
          <span>ADMIT HUB</span>
        </a>

        <button
          class="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="mainNavbar">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-3">
            @if (!auth.isAuthenticated()) {
              <li class="nav-item">
                <a class="nav-link" routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Home</a>
              </li>
              <li class="nav-item">
                <a class="nav-link" routerLink="/about" routerLinkActive="active">About</a>
              </li>
              <li class="nav-item">
                <a class="nav-link" routerLink="/features" routerLinkActive="active">Features</a>
              </li>
            }

            @if (auth.isAuthenticated() && !auth.isAdmin()) {
              <li class="nav-item">
                <a class="nav-link" routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
              </li>
              <li class="nav-item">
                <a class="nav-link" routerLink="/profile" routerLinkActive="active">Profile</a>
              </li>
              <li class="nav-item">
                <a class="nav-link" routerLink="/predict" routerLinkActive="active">Predict</a>
              </li>
              <li class="nav-item">
                <a class="nav-link" routerLink="/recommendations" routerLinkActive="active">Recommendations</a>
              </li>
              <li class="nav-item">
                <a class="nav-link" routerLink="/colleges" routerLinkActive="active">Colleges</a>
              </li>
              <li class="nav-item">
                <a class="nav-link" routerLink="/compare" routerLinkActive="active">Compare</a>
              </li>
              <li class="nav-item">
                <a class="nav-link" routerLink="/saved-colleges" routerLinkActive="active">Saved</a>
              </li>
              <li class="nav-item">
                <a class="nav-link" routerLink="/history" routerLinkActive="active">History</a>
              </li>
            }

            @if (auth.isAuthenticated() && auth.isAdmin()) {
              <li class="nav-item">
                <a class="nav-link" routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Admin Overview</a>
              </li>
              <li class="nav-item">
                <a class="nav-link" routerLink="/admin/students" routerLinkActive="active">Students</a>
              </li>
              <li class="nav-item">
                <a class="nav-link" routerLink="/admin/colleges" routerLinkActive="active">Manage Colleges</a>
              </li>
              <li class="nav-item">
                <a class="nav-link" routerLink="/admin/analytics" routerLinkActive="active">Analytics</a>
              </li>
            }
          </ul>

          <div class="d-flex align-items-center gap-2">
            @if (!auth.isAuthenticated()) {
              <a class="btn btn-outline-light btn-sm px-3" routerLink="/login">Sign In</a>
              <a class="btn btn-royal btn-sm px-3" routerLink="/register">Create Account</a>
            } @else {
              <div class="dropdown">
                <button
                  class="btn btn-outline-light btn-sm dropdown-toggle d-flex align-items-center gap-2 px-3"
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <i class="bi bi-person-circle"></i>
                  <span>{{ auth.currentUser()?.full_name }}</span>
                  @if (auth.isAdmin()) {
                    <span class="badge bg-warning text-dark">Admin</span>
                  }
                </button>
                <ul class="dropdown-menu dropdown-menu-end shadow border-0 rounded-3">
                  @if (!auth.isAdmin()) {
                    <li>
                      <a class="dropdown-item" routerLink="/settings">
                        <i class="bi bi-gear me-2"></i>Account Settings
                      </a>
                    </li>
                    <li><hr class="dropdown-divider" /></li>
                  }
                  <li>
                    <button class="dropdown-item text-danger" type="button" (click)="logout()">
                      <i class="bi bi-box-arrow-right me-2"></i>Sign Out
                    </button>
                  </li>
                </ul>
              </div>
            }
          </div>
        </div>
      </div>
    </nav>
  `,
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
  private readonly notify = inject(NotificationService);

  logout(): void {
    this.auth.logout(true);
    this.notify.info('You have been signed out.');
  }
}
