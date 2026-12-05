import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { NotificationService } from '../core/services/notification.service';
import { StudentService } from '../core/services/student.service';

@Component({
  selector: 'app-academic-profile',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="container py-4">
      <div class="row justify-content-center">
        <div class="col-lg-9">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h2 class="section-header-title mb-1">Student Academic Profile</h2>
              <p class="text-muted small mb-0">
                Validated against the Graduate Admission Prediction dataset schema.
              </p>
            </div>
            <span class="badge badge-soft-royal px-3 py-2">
              Completion: {{ completionPct() }}%
            </span>
          </div>

          <div class="admit-card p-4 p-md-5">
            @if (loading()) {
              <div class="text-center py-4">
                <div class="spinner-border text-royal"></div>
              </div>
            } @else {
              <form [formGroup]="form" (ngSubmit)="onSubmit()">
                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label small fw-semibold text-navy">
                      GRE Score <span class="text-muted fw-normal">(260 – 340)</span>
                    </label>
                    <input
                      type="number"
                      class="form-control"
                      formControlName="gre_score"
                      placeholder="e.g., 322"
                      [class.is-invalid]="isInvalid('gre_score')"
                    />
                    <div class="form-text">Combined Verbal + Quantitative GRE score (max 340).</div>
                    @if (isInvalid('gre_score')) {
                      <div class="invalid-feedback">Enter an integer between 260 and 340.</div>
                    }
                  </div>

                  <div class="col-md-6">
                    <label class="form-label small fw-semibold text-navy">
                      TOEFL Score <span class="text-muted fw-normal">(0 – 120)</span>
                    </label>
                    <input
                      type="number"
                      class="form-control"
                      formControlName="toefl_score"
                      placeholder="e.g., 110"
                      [class.is-invalid]="isInvalid('toefl_score')"
                    />
                    <div class="form-text">TOEFL iBT total score (max 120).</div>
                    @if (isInvalid('toefl_score')) {
                      <div class="invalid-feedback">Enter an integer between 0 and 120.</div>
                    }
                  </div>

                  <div class="col-md-4">
                    <label class="form-label small fw-semibold text-navy">
                      University Rating <span class="text-muted fw-normal">(1 – 5)</span>
                    </label>
                    <select
                      class="form-select"
                      formControlName="university_rating"
                      [class.is-invalid]="isInvalid('university_rating')"
                    >
                      <option [ngValue]="1">1 — Developing</option>
                      <option [ngValue]="2">2 — Standard</option>
                      <option [ngValue]="3">3 — Reputable</option>
                      <option [ngValue]="4">4 — Highly Ranked</option>
                      <option [ngValue]="5">5 — Top Tier</option>
                    </select>
                    <div class="form-text">Rating of your undergraduate institution.</div>
                  </div>

                  <div class="col-md-4">
                    <label class="form-label small fw-semibold text-navy">
                      SOP Strength <span class="text-muted fw-normal">(1.0 – 5.0)</span>
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      class="form-control"
                      formControlName="sop"
                      [class.is-invalid]="isInvalid('sop')"
                    />
                    <div class="form-text">Statement of Purpose quality rating.</div>
                    @if (isInvalid('sop')) {
                      <div class="invalid-feedback">Enter a value between 1.0 and 5.0.</div>
                    }
                  </div>

                  <div class="col-md-4">
                    <label class="form-label small fw-semibold text-navy">
                      LOR Strength <span class="text-muted fw-normal">(1.0 – 5.0)</span>
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      class="form-control"
                      formControlName="lor"
                      [class.is-invalid]="isInvalid('lor')"
                    />
                    <div class="form-text">Letter of Recommendation strength.</div>
                    @if (isInvalid('lor')) {
                      <div class="invalid-feedback">Enter a value between 1.0 and 5.0.</div>
                    }
                  </div>

                  <div class="col-md-6">
                    <label class="form-label small fw-semibold text-navy">
                      Undergraduate CGPA <span class="text-muted fw-normal">(0.0 – 10.0)</span>
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      class="form-control"
                      formControlName="cgpa"
                      placeholder="e.g., 8.85"
                      [class.is-invalid]="isInvalid('cgpa')"
                    />
                    <div class="form-text">10-point CGPA scale used by the ML model.</div>
                    @if (isInvalid('cgpa')) {
                      <div class="invalid-feedback">Enter a CGPA between 0.0 and 10.0.</div>
                    }
                  </div>

                  <div class="col-md-6 d-flex align-items-center">
                    <div class="form-check form-switch mt-3">
                      <input
                        class="form-check-input"
                        type="checkbox"
                        id="researchSwitch"
                        formControlName="research"
                      />
                      <label class="form-check-label fw-semibold text-navy" for="researchSwitch">
                        Research Experience (Publications / Faculty Projects)
                      </label>
                      <div class="form-text">Indicates whether you have documented research experience.</div>
                    </div>
                  </div>

                  <div class="col-12"><hr class="my-2" /></div>

                  <div class="col-md-6">
                    <label class="form-label small fw-semibold text-navy">Target Graduate Degree (Optional)</label>
                    <input
                      type="text"
                      class="form-control"
                      formControlName="target_degree"
                      placeholder="e.g., M.S. in Computer Science"
                    />
                  </div>

                  <div class="col-md-6">
                    <label class="form-label small fw-semibold text-navy">Preferred Country (Optional)</label>
                    <input
                      type="text"
                      class="form-control"
                      formControlName="preferred_country"
                      placeholder="e.g., United States, Canada"
                    />
                  </div>

                  <div class="col-12">
                    <label class="form-label small fw-semibold text-navy">Academic Background Summary (Optional)</label>
                    <textarea
                      class="form-control"
                      rows="3"
                      formControlName="bio"
                      placeholder="Brief notes on internships, projects, or target specializations..."
                    ></textarea>
                  </div>
                </div>

                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-4">
                  <a routerLink="/predict" class="btn btn-outline-royal">
                    Go to Admission Prediction <i class="bi bi-arrow-right ms-1"></i>
                  </a>
                  <button type="submit" class="btn btn-royal px-4" [disabled]="saving()">
                    @if (saving()) {
                      <span class="spinner-border spinner-border-sm me-2"></span>Saving...
                    } @else {
                      <i class="bi bi-save me-2"></i>Save Academic Profile
                    }
                  </button>
                </div>
              </form>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class AcademicProfileComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly studentService = inject(StudentService);
  private readonly notify = inject(NotificationService);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly completionPct = signal(0);

  readonly form = this.fb.group({
    gre_score: [315, [Validators.required, Validators.min(260), Validators.max(340)]],
    toefl_score: [105, [Validators.required, Validators.min(0), Validators.max(120)]],
    university_rating: [3, [Validators.required, Validators.min(1), Validators.max(5)]],
    sop: [3.5, [Validators.required, Validators.min(1), Validators.max(5)]],
    lor: [3.5, [Validators.required, Validators.min(1), Validators.max(5)]],
    cgpa: [8.5, [Validators.required, Validators.min(0), Validators.max(10)]],
    research: [false, [Validators.required]],
    target_degree: [''],
    preferred_country: [''],
    bio: [''],
  });

  ngOnInit(): void {
    this.studentService.getProfile().subscribe({
      next: (p) => {
        this.completionPct.set(p.completion_percentage);
        if (p.gre_score !== null) {
          this.form.patchValue({
            gre_score: p.gre_score,
            toefl_score: p.toefl_score,
            university_rating: p.university_rating,
            sop: p.sop,
            lor: p.lor,
            cgpa: p.cgpa,
            research: !!p.research,
            target_degree: p.target_degree || '',
            preferred_country: p.preferred_country || '',
            bio: p.bio || '',
          });
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.notify.error('Could not load academic profile.');
      },
    });
  }

  isInvalid(field: keyof typeof this.form.controls): boolean {
    const ctrl = this.form.controls[field];
    return ctrl.invalid && (ctrl.dirty || ctrl.touched);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notify.error('Please fix the highlighted validation errors.');
      return;
    }

    const v = this.form.getRawValue();
    this.saving.set(true);
    this.studentService
      .updateProfile({
        gre_score: Math.round(Number(v.gre_score)),
        toefl_score: Math.round(Number(v.toefl_score)),
        university_rating: Math.round(Number(v.university_rating)),
        sop: Number(v.sop),
        lor: Number(v.lor),
        cgpa: Number(v.cgpa),
        research: Boolean(v.research),
        target_degree: v.target_degree || null,
        preferred_country: v.preferred_country || null,
        bio: v.bio || null,
      })
      .subscribe({
        next: (saved) => {
          this.saving.set(false);
          this.completionPct.set(saved.completion_percentage);
          this.notify.success('Academic profile saved successfully.');
        },
        error: (err) => {
          this.saving.set(false);
          this.notify.error(err?.error?.detail || 'Failed to save profile.');
        },
      });
  }
}
