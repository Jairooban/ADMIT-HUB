import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { AuthService } from '../core/services/auth.service';
import { NotificationService } from '../core/services/notification.service';

@Component({
  selector: 'app-student-settings',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="container py-4">
      <div class="row justify-content-center g-4">
        <div class="col-lg-8">
          <h2 class="section-header-title mb-1">Account Settings</h2>
          <p class="small text-muted mb-4">Manage your ADMIT HUB account details and security.</p>

          <div class="admit-card p-4 mb-4">
            <h5 class="fw-bold text-navy mb-3">Profile Information</h5>
            <form [formGroup]="profileForm" (ngSubmit)="saveProfile()">
              <div class="mb-3">
                <label class="form-label small fw-semibold text-navy">Full Name</label>
                <input type="text" class="form-control" formControlName="full_name" />
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold text-navy">Email Address</label>
                <input
                  type="email"
                  class="form-control bg-light"
                  [value]="auth.currentUser()?.email || ''"
                  readonly
                />
              </div>
              <button type="submit" class="btn btn-royal btn-sm" [disabled]="savingName()">
                Update Name
              </button>
            </form>
          </div>

          <div class="admit-card p-4">
            <h5 class="fw-bold text-navy mb-3">Change Password</h5>
            <form [formGroup]="pwForm" (ngSubmit)="changePassword()">
              <div class="mb-3">
                <label class="form-label small fw-semibold text-navy">Current Password</label>
                <input type="password" class="form-control" formControlName="current_password" />
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold text-navy">New Password (min 8 chars)</label>
                <input type="password" class="form-control" formControlName="new_password" />
              </div>
              <div class="mb-3">
                <label class="form-label small fw-semibold text-navy">Confirm New Password</label>
                <input type="password" class="form-control" formControlName="confirm_new_password" />
              </div>
              <button type="submit" class="btn btn-outline-royal btn-sm" [disabled]="savingPw()">
                Change Password
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class StudentSettingsComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly notify = inject(NotificationService);

  readonly savingName = signal(false);
  readonly savingPw = signal(false);

  readonly profileForm = this.fb.nonNullable.group({
    full_name: ['', [Validators.required, Validators.minLength(2)]],
  });

  readonly pwForm = this.fb.nonNullable.group({
    current_password: ['', [Validators.required]],
    new_password: ['', [Validators.required, Validators.minLength(8)]],
    confirm_new_password: ['', [Validators.required]],
  });

  ngOnInit(): void {
    const user = this.auth.currentUser();
    if (user) {
      this.profileForm.patchValue({ full_name: user.full_name });
    }
  }

  saveProfile(): void {
    if (this.profileForm.invalid) return;
    this.savingName.set(true);
    this.auth.updateSettings(this.profileForm.getRawValue().full_name).subscribe({
      next: () => {
        this.savingName.set(false);
        this.notify.success('Display name updated.');
      },
      error: (err) => {
        this.savingName.set(false);
        this.notify.error(err?.error?.detail || 'Update failed.');
      },
    });
  }

  changePassword(): void {
    if (this.pwForm.invalid) return;
    const val = this.pwForm.getRawValue();
    if (val.new_password !== val.confirm_new_password) {
      this.notify.error('New password and confirmation do not match.');
      return;
    }
    this.savingPw.set(true);
    this.auth.changePassword(val).subscribe({
      next: () => {
        this.savingPw.set(false);
        this.pwForm.reset();
        this.notify.success('Password changed successfully.');
      },
      error: (err) => {
        this.savingPw.set(false);
        this.notify.error(err?.error?.detail || 'Password change failed.');
      },
    });
  }
}
