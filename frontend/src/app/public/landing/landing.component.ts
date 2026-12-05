import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { ModelInfo } from '../../core/models/api.models';
import { AuthService } from '../../core/services/auth.service';
import { PredictionService } from '../../core/services/prediction.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  template: `
    <!-- Hero Section -->
    <section class="bg-navy text-white py-5">
      <div class="container py-lg-5">
        <div class="row align-items-center g-5">
          <div class="col-lg-7">
            <span class="badge rounded-pill bg-white bg-opacity-10 text-white px-3 py-2 mb-3 fw-medium">
              <i class="bi bi-cpu me-1"></i> Machine Learning Powered Graduate Admission Intelligence
            </span>
            <h1 class="display-5 fw-bold lh-sm mb-3">
              Plan Your Graduate Admissions with Data-Driven Clarity
            </h1>
            <p class="lead text-white-50 mb-4">
              ADMIT HUB combines a transparent Linear Regression model trained on historical
              graduate admissions data with structured college matching, side-by-side comparison,
              and progress tracking.
            </p>
            <div class="d-flex flex-wrap gap-3">
              @if (!auth.isAuthenticated()) {
                <a class="btn btn-royal btn-lg px-4" routerLink="/register">
                  Get Started Free <i class="bi bi-arrow-right ms-1"></i>
                </a>
                <a class="btn btn-outline-light btn-lg px-4" routerLink="/login">
                  Student &amp; Admin Sign In
                </a>
              } @else {
                <a
                  class="btn btn-royal btn-lg px-4"
                  [routerLink]="auth.isAdmin() ? '/admin' : '/dashboard'"
                >
                  Open My Dashboard <i class="bi bi-arrow-right ms-1"></i>
                </a>
              }
            </div>
            <p class="small text-white-50 mt-3 mb-0">
              <i class="bi bi-info-circle me-1"></i>
              Predictions are statistical estimates based on historical patterns, not guaranteed admission decisions.
            </p>
          </div>

          <div class="col-lg-5">
            <div class="admit-card p-4 text-dark bg-white">
              <div class="d-flex align-items-center justify-content-between mb-3">
                <h5 class="fw-bold text-navy mb-0">Live ML Model Transparency</h5>
                <span class="badge badge-soft-royal px-2 py-1">Linear Regression</span>
              </div>
              @if (modelInfo(); as info) {
                <p class="small text-muted mb-3">
                  Trained on <strong>{{ info.dataset_file }}</strong> ({{ info.train_samples }} train /
                  {{ info.test_samples }} test records).
                </p>
                <div class="row g-2 mb-3">
                  <div class="col-6">
                    <div class="p-3 rounded-3 bg-light">
                      <div class="small text-muted">R² Score</div>
                      <div class="fs-4 fw-bold text-royal">{{ info.metrics.r2_score | number: '1.3-3' }}</div>
                    </div>
                  </div>
                  <div class="col-6">
                    <div class="p-3 rounded-3 bg-light">
                      <div class="small text-muted">Test MAE</div>
                      <div class="fs-4 fw-bold text-navy">{{ info.metrics.mae | number: '1.4-4' }}</div>
                    </div>
                  </div>
                  <div class="col-6">
                    <div class="p-3 rounded-3 bg-light">
                      <div class="small text-muted">Test RMSE</div>
                      <div class="fs-5 fw-bold text-navy">{{ info.metrics.rmse | number: '1.4-4' }}</div>
                    </div>
                  </div>
                  <div class="col-6">
                    <div class="p-3 rounded-3 bg-light">
                      <div class="small text-muted">Predictors</div>
                      <div class="fs-5 fw-bold text-navy">7 Academic Inputs</div>
                    </div>
                  </div>
                </div>
              } @else {
                <div class="py-4 text-center text-muted small">
                  <div class="spinner-border spinner-border-sm text-royal me-2"></div>
                  Connecting to prediction engine...
                </div>
              }
              <a routerLink="/features" class="btn btn-outline-royal w-100 btn-sm">
                Explore Platform Capabilities
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Core Pillars -->
    <section class="py-5">
      <div class="container py-3">
        <div class="text-center mb-5">
          <h2 class="section-header-title mb-2">Built for Serious Applicants</h2>
          <p class="text-muted mx-auto" style="max-width: 640px">
            Every calculation, recommendation tier, and comparison metric is backed by real
            stored profiles and reproducible modeling.
          </p>
        </div>

        <div class="row g-4">
          <div class="col-md-4">
            <div class="admit-card admit-card-hover p-4 h-100">
              <div class="kpi-icon-box mb-3"><i class="bi bi-graph-up-arrow"></i></div>
              <h5 class="fw-bold text-navy">ML Admission Estimation</h5>
              <p class="text-muted small mb-0">
                Evaluate GRE, TOEFL, CGPA, University Rating, SOP, LOR, and Research experience
                using a persisted scikit-learn Linear Regression model.
              </p>
            </div>
          </div>
          <div class="col-md-4">
            <div class="admit-card admit-card-hover p-4 h-100">
              <div class="kpi-icon-box mb-3"><i class="bi bi-building-check"></i></div>
              <h5 class="fw-bold text-navy">Tiered College Matching</h5>
              <p class="text-muted small mb-0">
                Automatically organize colleges into Ambitious, Target, and Safer Options using
                transparent academic threshold scoring.
              </p>
            </div>
          </div>
          <div class="col-md-4">
            <div class="admit-card admit-card-hover p-4 h-100">
              <div class="kpi-icon-box mb-3"><i class="bi bi-columns-gap"></i></div>
              <h5 class="fw-bold text-navy">Side-by-Side Comparison</h5>
              <p class="text-muted small mb-0">
                Bookmark preferred universities, compare tuition, courses, and score gaps, and track
                how your readiness evolves over time.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class LandingComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly predictionService = inject(PredictionService);
  readonly modelInfo = signal<ModelInfo | null>(null);

  ngOnInit(): void {
    this.predictionService.getModelInfo().subscribe({
      next: (info) => this.modelInfo.set(info),
      error: () => {},
    });
  }
}
