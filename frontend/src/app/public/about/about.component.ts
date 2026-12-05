import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { ModelInfo } from '../../core/models/api.models';
import { PredictionService } from '../../core/services/prediction.service';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  template: `
    <div class="container py-5">
      <div class="row justify-content-center">
        <div class="col-lg-10">
          <div class="admit-card p-4 p-md-5 mb-4">
            <span class="badge badge-soft-royal px-3 py-2 mb-3">About ADMIT HUB</span>
            <h1 class="section-header-title mb-3">
              Transparent Graduate Admission Guidance
            </h1>
            <p class="text-muted lead">
              ADMIT HUB is a full-stack academic analytics and university recommendation platform
              designed to help graduate applicants evaluate their readiness objectively.
            </p>
            <hr class="my-4" />
            <div class="row g-4">
              <div class="col-md-6">
                <h5 class="fw-bold text-navy">Methodology &amp; Ethics</h5>
                <p class="small text-muted">
                  Admission probability estimates are computed using a Linear Regression model trained
                  on the Graduate Admission dataset (<code>Admission_Predict_Ver1.1.csv</code>).
                  We display real test-split evaluation metrics rather than inflated accuracy claims,
                  and clearly note that historical patterns do not guarantee admission.
                </p>
              </div>
              <div class="col-md-6">
                <h5 class="fw-bold text-navy">Verified vs. Sample Data</h5>
                <p class="small text-muted">
                  Universities in the catalog clearly display whether their admission thresholds and
                  tuition figures come from a sample dataset or administrator-verified records.
                  Administrators can maintain and update official records at any time.
                </p>
              </div>
            </div>
          </div>

          @if (modelInfo(); as info) {
            <div class="admit-card p-4 p-md-5">
              <h4 class="fw-bold text-navy mb-3">Model Audit Summary</h4>
              <div class="row g-3 mb-4">
                <div class="col-6 col-md-3">
                  <div class="p-3 bg-light rounded-3">
                    <div class="small text-muted">MAE</div>
                    <div class="fs-5 fw-bold text-navy">{{ info.metrics.mae | number: '1.4-4' }}</div>
                  </div>
                </div>
                <div class="col-6 col-md-3">
                  <div class="p-3 bg-light rounded-3">
                    <div class="small text-muted">MSE</div>
                    <div class="fs-5 fw-bold text-navy">{{ info.metrics.mse | number: '1.4-4' }}</div>
                  </div>
                </div>
                <div class="col-6 col-md-3">
                  <div class="p-3 bg-light rounded-3">
                    <div class="small text-muted">RMSE</div>
                    <div class="fs-5 fw-bold text-navy">{{ info.metrics.rmse | number: '1.4-4' }}</div>
                  </div>
                </div>
                <div class="col-6 col-md-3">
                  <div class="p-3 bg-light rounded-3">
                    <div class="small text-muted">R² Score</div>
                    <div class="fs-5 fw-bold text-royal">{{ info.metrics.r2_score | number: '1.4-4' }}</div>
                  </div>
                </div>
              </div>
              <a routerLink="/register" class="btn btn-royal">Create Student Account</a>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class AboutComponent implements OnInit {
  private readonly predictionService = inject(PredictionService);
  readonly modelInfo = signal<ModelInfo | null>(null);

  ngOnInit(): void {
    this.predictionService.getModelInfo().subscribe({
      next: (m) => this.modelInfo.set(m),
      error: () => {},
    });
  }
}
