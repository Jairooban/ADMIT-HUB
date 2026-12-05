import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

function matchPasswords(group: AbstractControl): ValidationErrors | null {
  const pass = group.get('password')?.value;
  const confirm = group.get('confirm_password')?.value;
  return pass && confirm && pass !== confirm ? { mismatch: true } : null;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="container py-5">
      <div class="row justify-content-center">
        <div class="col-md-8 col-lg-5">
          <div class="admit-card p-4 p-md-5">
            <div class="text-center mb-4">
              <div class="kpi-icon-box mx-auto mb-3"><i class="bi bi-person-plus-fill"></i></div>
              <h2 class="section-header-title h3 mb-1">Create Student Account</h2>
              <p class="text-muted small mb-0">
                Start evaluating your graduate admission prospects
              </p>
            </div>

            @if (errorMsg()) {
              <div class="alert alert-danger py-2 small">{{ errorMsg() }}</div>
            }

            <form [formGroup]="form" (ngSubmit)="onSubmit()">
              <div class="mb-3">
                <label class="form-label small fw-semibold text-navy">Full Name</label>
                <input
                  type="text"
                  class="form-control"
                  formControlName="full_name"
                  placeholder="e.g., Priya Nair"
                  [class.is-invalid]="isInvalid('full_name')"
                />
                @if (isInvalid('full_name')) {
                  <div class="invalid-feedback">Full name must be at least 2 characters.</div>
                }
              </div>

              <div class="mb-3">
                <label class="form-label small fw-semibold text-navy">Email Address</label>
                <input
                  type="email"
                  class="form-control"
                  formControlName="email"
                  placeholder="priya@example.com"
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
                  placeholder="Minimum 8 characters"
                  [class.is-invalid]="isInvalid('password')"
                />
                @if (isInvalid('password')) {
                  <div class="invalid-feedback">Password must be at least 8 characters.</div>
                }
              </div>

              <div class="mb-4">
                <label class="form-label small fw-semibold text-navy">Confirm Password</label>
                <input
                  type="password"
                  class="form-control"
                  formControlName="confirm_password"
                  placeholder="Re-enter password"
                  [class.is-invalid]="isInvalid('confirm_password') || passwordMismatch()"
                />
                @if (passwordMismatch()) {
                  <div class="invalid-feedback d-block">Passwords do not match.</div>
                }
              </div>

              <button
                type="submit"
                class="btn btn-royal w-100 py-2"
                [disabled]="loading()"
              >
                @if (loading()) {
                  <span class="spinner-border spinner-border-sm me-2"></span>Creating Account...
                } @else {
                  Create Account
                }
              </button>
            </form>

            <p class="text-center small text-muted mt-4 mb-0">
              Already registered?
              <a routerLink="/login" class="text-royal fw-semibold text-decoration-none">Sign In</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notify = inject(NotificationService);

  readonly loading = signal(false);
  readonly errorMsg = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group(
    {
      full_name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(128)]],
      confirm_password: ['', [Validators.required]],
    },
    { validators: matchPasswords },
  );

  isInvalid(field: 'full_name' | 'email' | 'password' | 'confirm_password'): boolean {
    const ctrl = this.form.controls[field];
    return ctrl.invalid && (ctrl.dirty || ctrl.touched);
  }

  passwordMismatch(): boolean {
    const ctrl = this.form.controls.confirm_password;
    return this.form.hasError('mismatch') && (ctrl.dirty || ctrl.touched);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMsg.set(null);

    this.auth.register(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.notify.success(`Account created! Welcome to ADMIT HUB, ${res.user.full_name}.`);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(err?.error?.detail || 'Registration failed. Please check your inputs.');
      },
    });
  }
}
