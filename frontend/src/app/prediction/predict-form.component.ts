import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { NotificationService } from '../core/services/notification.service';
import { PredictionService } from '../core/services/prediction.service';
import { StudentService } from '../core/services/student.service';

@Component({
  selector: 'app-predict-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="container py-4">
      <div class="row justify-content-center">
        <div class="col-lg-9">
          <div class="mb-3">
            <h2 class="section-header-title mb-1">Admission Probability Prediction</h2>
            <p class="text-muted small mb-0">
              Submit your academic scores to run the persisted Linear Regression model.
            </p>
          </div>

          <div class="admit-card p-4 p-md-5">
            <div class="alert alert-info border-0 bg-light small mb-4">
              <i class="bi bi-info-circle-fill text-royal me-2"></i>
              If you have saved your academic profile, your values are pre-filled below. You can
              test what-if scenarios or update your profile simultaneously.
            </div>

            <form [formGroup]="form" (ngSubmit)="onSubmit()">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label small fw-semibold text-navy">GRE Score (260 – 340)</label>
                  <input
                    type="number"
                    class="form-control"
                    formControlName="gre_score"
                    [class.is-invalid]="isInvalid('gre_score')"
                  />
                  @if (isInvalid('gre_score')) {
                    <div class="invalid-feedback">GRE must be between 260 and 340.</div>
                  }
                </div>

                <div class="col-md-6">
                  <label class="form-label small fw-semibold text-navy">TOEFL Score (0 – 120)</label>
                  <input
                    type="number"
                    class="form-control"
                    formControlName="toefl_score"
                    [class.is-invalid]="isInvalid('toefl_score')"
                  />
                  @if (isInvalid('toefl_score')) {
                    <div class="invalid-feedback">TOEFL must be between 0 and 120.</div>
                  }
                </div>

                <div class="col-md-4">
                  <label class="form-label small fw-semibold text-navy">University Rating (1 – 5)</label>
                  <select class="form-select" formControlName="university_rating">
                    <option [ngValue]="1">1</option>
                    <option [ngValue]="2">2</option>
                    <option [ngValue]="3">3</option>
                    <option [ngValue]="4">4</option>
                    <option [ngValue]="5">5</option>
                  </select>
                </div>

                <div class="col-md-4">
                  <label class="form-label small fw-semibold text-navy">SOP Rating (1.0 – 5.0)</label>
                  <input
                    type="number"
                    step="0.5"
                    class="form-control"
                    formControlName="sop"
                    [class.is-invalid]="isInvalid('sop')"
                  />
                  @if (isInvalid('sop')) {
                    <div class="invalid-feedback">SOP must be between 1.0 and 5.0.</div>
                  }
                </div>

                <div class="col-md-4">
                  <label class="form-label small fw-semibold text-navy">LOR Rating (1.0 – 5.0)</label>
                  <input
                    type="number"
                    step="0.5"
                    class="form-control"
                    formControlName="lor"
                    [class.is-invalid]="isInvalid('lor')"
                  />
                  @if (isInvalid('lor')) {
                    <div class="invalid-feedback">LOR must be between 1.0 and 5.0.</div>
                  }
                </div>

                <div class="col-md-6">
                  <label class="form-label small fw-semibold text-navy">CGPA (0.0 – 10.0)</label>
                  <input
                    type="number"
                    step="0.01"
                    class="form-control"
                    formControlName="cgpa"
                    [class.is-invalid]="isInvalid('cgpa')"
                  />
                  @if (isInvalid('cgpa')) {
                    <div class="invalid-feedback">CGPA must be between 0.0 and 10.0.</div>
                  }
                </div>

                <div class="col-md-6 d-flex align-items-end">
                  <div class="form-check form-switch mb-2">
                    <input
                      class="form-check-input"
                      type="checkbox"
                      id="predResearch"
                      formControlName="research"
                    />
                    <label class="form-check-label fw-semibold text-navy" for="predResearch">
                      Research Experience
                    </label>
                  </div>
                </div>

                <div class="col-12">
                  <div class="form-check mt-2">
                    <input
                      class="form-check-input"
                      type="checkbox"
                      id="saveProfileCheck"
                      formControlName="save_to_profile"
                    />
                    <label class="form-check-label small text-muted" for="saveProfileCheck">
                      Also save these values to my Academic Profile
                    </label>
                  </div>
                </div>
              </div>

              <div class="mt-4 d-flex justify-content-end">
                <button type="submit" class="btn btn-royal btn-lg px-4" [disabled]="submitting()">
                  @if (submitting()) {
                    <span class="spinner-border spinner-border-sm me-2"></span>Calculating Estimate...
                  } @else {
                    <i class="bi bi-cpu me-2"></i>Predict Admission Probability
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class PredictFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly studentService = inject(StudentService);
  private readonly predictionService = inject(PredictionService);
  private readonly notify = inject(NotificationService);
  private readonly router = inject(Router);

  readonly submitting = signal(false);

  readonly form = this.fb.nonNullable.group({
    gre_score: [318, [Validators.required, Validators.min(260), Validators.max(340)]],
    toefl_score: [108, [Validators.required, Validators.min(0), Validators.max(120)]],
    university_rating: [3, [Validators.required, Validators.min(1), Validators.max(5)]],
    sop: [4.0, [Validators.required, Validators.min(1), Validators.max(5)]],
    lor: [4.0, [Validators.required, Validators.min(1), Validators.max(5)]],
    cgpa: [8.7, [Validators.required, Validators.min(0), Validators.max(10)]],
    research: [true],
    save_to_profile: [true],
  });

  ngOnInit(): void {
    this.studentService.getProfile().subscribe({
      next: (p) => {
        if (p.is_complete && p.gre_score !== null) {
          this.form.patchValue({
            gre_score: p.gre_score,
            toefl_score: p.toefl_score ?? 108,
            university_rating: p.university_rating ?? 3,
            sop: p.sop ?? 4.0,
            lor: p.lor ?? 4.0,
            cgpa: p.cgpa ?? 8.7,
            research: Boolean(p.research),
          });
        }
      },
      error: () => {},
    });
  }

  isInvalid(field: keyof typeof this.form.controls): boolean {
    const ctrl = this.form.controls[field];
    return ctrl.invalid && (ctrl.dirty || ctrl.touched);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notify.error('Please enter valid scores within dataset ranges.');
      return;
    }

    const v = this.form.getRawValue();
    this.submitting.set(true);
    this.predictionService
      .predict({
        gre_score: Math.round(v.gre_score),
        toefl_score: Math.round(v.toefl_score),
        university_rating: Math.round(v.university_rating),
        sop: Number(v.sop),
        lor: Number(v.lor),
        cgpa: Number(v.cgpa),
        research: Boolean(v.research),
        save_to_profile: Boolean(v.save_to_profile),
      })
      .subscribe({
        next: (res) => {
          this.submitting.set(false);
          this.notify.success('Admission prediction generated.');
          this.router.navigate(['/predict/results', res.id]);
        },
        error: (err) => {
          this.submitting.set(false);
          this.notify.error(err?.error?.detail || 'Prediction failed.');
        },
      });
  }
}
