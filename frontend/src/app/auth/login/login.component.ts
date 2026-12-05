import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="container py-5">
      <div class="row justify-content-center">
        <div class="col-md-7 col-lg-5">
          <div class="admit-card p-4 p-md-5">
            <div class="text-center mb-4">
              <div class="kpi-icon-box mx-auto mb-3"><i class="bi bi-box-arrow-in-right"></i></div>
              <h2 class="section-header-title h3 mb-1">Welcome Back</h2>
              <p class="text-muted small mb-0">Sign in to your ADMIT HUB account</p>
            </div>

            @if (errorMsg()) {
              <div class="alert alert-danger py-2 small">{{ errorMsg() }}</div>
            }

            <form [formGroup]="form" (ngSubmit)="onSubmit()">
              <div class="mb-3">
                <label class="form-label small fw-semibold text-navy">Email Address</label>
                <input
                  type="email"
                  class="form-control"
                  formControlName="email"
                  placeholder="student@university.edu"
                  [class.is-invalid]="isInvalid('email')"
                />
                @if (isInvalid('email')) {
                  <div class="invalid-feedback">Please enter a valid email address.</div>
                }
              </div>

              <div class="mb-3">
                <label class="form-label small fw-semibold text-navy">Password</label>
                <input
                  type="password"
                  class="form-control"
                  formControlName="password"
                  placeholder="Enter your password"
                  [class.is-invalid]="isInvalid('password')"
                />
                @if (isInvalid('password')) {
                  <div class="invalid-feedback">Password is required.</div>
                }
              </div>

              <div class="d-flex justify-content-between align-items-center mb-4">
                <div class="form-check">
                  <input
                    class="form-check-input"
                    type="checkbox"
                    id="rememberMe"
                    formControlName="remember_me"
                  />
                  <label class="form-check-label small text-muted" for="rememberMe">
                    Remember me
                  </label>
                </div>
              </div>

              <button
                type="submit"
                class="btn btn-royal w-100 py-2"
                [disabled]="loading()"
              >
                @if (loading()) {
                  <span class="spinner-border spinner-border-sm me-2"></span>Signing in...
                } @else {
                  Sign In
                }
              </button>
            </form>

            <p class="text-center small text-muted mt-4 mb-0">
              New to ADMIT HUB?
              <a routerLink="/register" class="text-royal fw-semibold text-decoration-none">
                Create a Student Account
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notify = inject(NotificationService);

  readonly loading = signal(false);
  readonly errorMsg = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
    remember_me: [false],
  });

  isInvalid(field: 'email' | 'password'): boolean {
    const ctrl = this.form.controls[field];
    return ctrl.invalid && (ctrl.dirty || ctrl.touched);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMsg.set(null);

    this.auth.login(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.notify.success(`Welcome back, ${res.user.full_name}!`);
        this.router.navigate([res.user.role === 'admin' ? '/admin' : '/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(err?.error?.detail || 'Sign in failed. Check your credentials.');
      },
    });
  }
}
