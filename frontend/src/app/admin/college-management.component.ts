import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { College } from '../core/models/api.models';
import { CollegeService } from '../core/services/college.service';
import { NotificationService } from '../core/services/notification.service';

@Component({
  selector: 'app-college-management',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyPipe],
  template: `
    <div class="container py-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h2 class="section-header-title mb-1">College Recommendation Data Management</h2>
          <p class="small text-muted mb-0">
            Add, update, verify, or remove university records and admission thresholds.
          </p>
        </div>
        <button type="button" class="btn btn-royal btn-sm" (click)="startCreate()">
          <i class="bi bi-plus-lg me-1"></i>Add College
        </button>
      </div>

      <!-- Create / Edit Form Card -->
      @if (showForm()) {
        <div class="admit-card p-4 mb-4 border-primary border-opacity-25">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold text-navy mb-0">
              {{ editingId() ? 'Edit College #' + editingId() : 'Add New College' }}
            </h5>
            <button type="button" class="btn-close" (click)="cancelForm()"></button>
          </div>

          <form [formGroup]="form" (ngSubmit)="saveCollege()">
            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label small fw-semibold text-navy">College Name</label>
                <input type="text" class="form-control" formControlName="name" />
              </div>
              <div class="col-md-3">
                <label class="form-label small fw-semibold text-navy">Location</label>
                <input type="text" class="form-control" formControlName="location" />
              </div>
              <div class="col-md-3">
                <label class="form-label small fw-semibold text-navy">Country</label>
                <input type="text" class="form-control" formControlName="country" />
              </div>

              <div class="col-md-6">
                <label class="form-label small fw-semibold text-navy">Website URL</label>
                <input type="url" class="form-control" formControlName="website" />
              </div>
              <div class="col-md-3">
                <label class="form-label small fw-semibold text-navy">Tuition Fee (USD)</label>
                <input type="number" class="form-control" formControlName="tuition_fee_usd" />
              </div>
              <div class="col-md-3">
                <label class="form-label small fw-semibold text-navy">Data Source Label</label>
                <input type="text" class="form-control" formControlName="data_source_label" />
              </div>

              <div class="col-md-3">
                <label class="form-label small fw-semibold text-navy">Min GRE (260-340)</label>
                <input type="number" class="form-control" formControlName="min_gre" />
              </div>
              <div class="col-md-3">
                <label class="form-label small fw-semibold text-navy">Min TOEFL (0-120)</label>
                <input type="number" class="form-control" formControlName="min_toefl" />
              </div>
              <div class="col-md-3">
                <label class="form-label small fw-semibold text-navy">Min CGPA (0-10)</label>
                <input type="number" step="0.1" class="form-control" formControlName="min_cgpa" />
              </div>
              <div class="col-md-3">
                <label class="form-label small fw-semibold text-navy">Min Univ Rating (1-5)</label>
                <input type="number" class="form-control" formControlName="min_university_rating" />
              </div>

              <div class="col-md-8">
                <label class="form-label small fw-semibold text-navy">Description</label>
                <input type="text" class="form-control" formControlName="description" />
              </div>
              <div class="col-md-4">
                <label class="form-label small fw-semibold text-navy">Primary Course (optional)</label>
                <input
                  type="text"
                  class="form-control"
                  formControlName="primary_course"
                  placeholder="e.g., M.S. in Computer Science"
                />
              </div>

              <div class="col-12">
                <div class="form-check">
                  <input
                    class="form-check-input"
                    type="checkbox"
                    id="verifiedCheck"
                    formControlName="is_verified"
                  />
                  <label class="form-check-label small fw-semibold text-navy" for="verifiedCheck">
                    Mark as Verified Official Data
                  </label>
                </div>
              </div>
            </div>

            <div class="d-flex justify-content-end gap-2 mt-3">
              <button type="button" class="btn btn-outline-secondary btn-sm" (click)="cancelForm()">
                Cancel
              </button>
              <button type="submit" class="btn btn-royal btn-sm" [disabled]="saving()">
                {{ saving() ? 'Saving...' : 'Save College' }}
              </button>
            </div>
          </form>
        </div>
      }

      <!-- Colleges Table -->
      <div class="admit-card p-0 overflow-hidden">
        @if (loading()) {
          <div class="text-center py-5"><div class="spinner-border text-royal"></div></div>
        } @else {
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>College</th>
                  <th>Country</th>
                  <th>Thresholds (GRE/TOEFL/CGPA)</th>
                  <th>Tuition</th>
                  <th>Data Source</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (c of colleges(); track c.id) {
                  <tr>
                    <td>
                      <div class="fw-semibold text-navy">{{ c.name }}</div>
                      <div class="small text-muted">{{ c.location }}</div>
                    </td>
                    <td>{{ c.country }}</td>
                    <td class="small">{{ c.min_gre }} / {{ c.min_toefl }} / {{ c.min_cgpa }}</td>
                    <td class="small">
                      {{ c.tuition_fee_usd ? (c.tuition_fee_usd | currency: 'USD' : 'symbol' : '1.0-0') : 'N/A' }}
                    </td>
                    <td>
                      <span
                        class="badge small"
                        [class.badge-soft-success]="c.is_verified"
                        [class.bg-light]="!c.is_verified"
                        [class.text-muted]="!c.is_verified"
                      >
                        {{ c.is_verified ? 'Verified' : 'Sample' }}
                      </span>
                    </td>
                    <td class="text-end">
                      <button
                        type="button"
                        class="btn btn-outline-royal btn-sm me-1"
                        (click)="startEdit(c)"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        class="btn btn-outline-danger btn-sm"
                        (click)="deleteCollege(c)"
                      >
                        Delete
                      </button>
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
export class CollegeManagementComponent implements OnInit {
  private readonly collegeService = inject(CollegeService);
  private readonly fb = inject(FormBuilder);
  private readonly notify = inject(NotificationService);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly showForm = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly colleges = signal<College[]>([]);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    location: ['', [Validators.required]],
    country: ['', [Validators.required]],
    website: ['https://', [Validators.required]],
    tuition_fee_usd: [35000],
    min_gre: [315, [Validators.required, Validators.min(260), Validators.max(340)]],
    min_toefl: [100, [Validators.required, Validators.min(0), Validators.max(120)]],
    min_cgpa: [8.2, [Validators.required, Validators.min(0), Validators.max(10)]],
    min_university_rating: [3, [Validators.required, Validators.min(1), Validators.max(5)]],
    description: [''],
    data_source_label: ['Verified Official Portal'],
    is_verified: [true],
    primary_course: ['M.S. in Computer Science'],
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.collegeService.listColleges({ page_size: 100 }).subscribe({
      next: (res) => {
        this.colleges.set(res.items);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.notify.error('Could not load colleges.');
      },
    });
  }

  startCreate(): void {
    this.editingId.set(null);
    this.form.reset({
      name: '',
      location: '',
      country: '',
      website: 'https://',
      tuition_fee_usd: 35000,
      min_gre: 315,
      min_toefl: 100,
      min_cgpa: 8.2,
      min_university_rating: 3,
      description: '',
      data_source_label: 'Verified Official Portal',
      is_verified: true,
      primary_course: 'M.S. in Computer Science',
    });
    this.showForm.set(true);
  }

  startEdit(c: College): void {
    this.editingId.set(c.id);
    this.form.patchValue({
      name: c.name,
      location: c.location,
      country: c.country,
      website: c.website,
      tuition_fee_usd: c.tuition_fee_usd ?? 0,
      min_gre: c.min_gre,
      min_toefl: c.min_toefl,
      min_cgpa: c.min_cgpa,
      min_university_rating: c.min_university_rating,
      description: c.description || '',
      data_source_label: c.data_source_label,
      is_verified: c.is_verified,
      primary_course: c.courses[0]?.name || '',
    });
    this.showForm.set(true);
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.editingId.set(null);
  }

  saveCollege(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notify.error('Please fill all required fields with valid values.');
      return;
    }

    const v = this.form.getRawValue();
    const payload = {
      name: v.name,
      location: v.location,
      country: v.country,
      website: v.website,
      description: v.description || null,
      tuition_fee_usd: v.tuition_fee_usd ? Number(v.tuition_fee_usd) : null,
      min_gre: Number(v.min_gre),
      min_toefl: Number(v.min_toefl),
      min_cgpa: Number(v.min_cgpa),
      min_university_rating: Number(v.min_university_rating),
      data_source_label: v.data_source_label,
      is_verified: Boolean(v.is_verified),
      courses: v.primary_course
        ? [
            {
              name: v.primary_course,
              degree_level: 'MS',
              duration_months: 24,
              tuition_fee_usd: v.tuition_fee_usd ? Number(v.tuition_fee_usd) : null,
            },
          ]
        : [],
    };

    this.saving.set(true);
    const id = this.editingId();
    const req$ = id
      ? this.collegeService.updateCollege(id, payload)
      : this.collegeService.createCollege(payload);

    req$.subscribe({
      next: () => {
        this.saving.set(false);
        this.showForm.set(false);
        this.editingId.set(null);
        this.notify.success(id ? 'College updated.' : 'College added.');
        this.load();
      },
      error: (err) => {
        this.saving.set(false);
        this.notify.error(err?.error?.detail || 'Save failed.');
      },
    });
  }

  deleteCollege(c: College): void {
    this.collegeService.deleteCollege(c.id).subscribe({
      next: () => {
        this.colleges.update((list) => list.filter((x) => x.id !== c.id));
        this.notify.info(`Deleted ${c.name}.`);
      },
      error: () => this.notify.error('Could not delete college.'),
    });
  }
}
