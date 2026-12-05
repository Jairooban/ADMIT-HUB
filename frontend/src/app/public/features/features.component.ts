import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-features',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="container py-5">
      <div class="text-center mb-5">
        <span class="badge badge-soft-royal px-3 py-2 mb-2">Platform Capabilities</span>
        <h1 class="section-header-title">Everything Needed for Smarter Applications</h1>
        <p class="text-muted mx-auto" style="max-width: 640px">
          From academic score validation to administrator-managed university catalogs, every module
          works together in real time.
        </p>
      </div>

      <div class="row g-4">
        @for (item of featureList; track item.title) {
          <div class="col-md-6 col-lg-4">
            <div class="admit-card admit-card-hover p-4 h-100">
              <div class="kpi-icon-box mb-3"><i [class]="'bi ' + item.icon"></i></div>
              <h5 class="fw-bold text-navy">{{ item.title }}</h5>
              <p class="small text-muted mb-0">{{ item.desc }}</p>
            </div>
          </div>
        }
      </div>

      <div class="text-center mt-5">
        <a routerLink="/register" class="btn btn-royal btn-lg px-4">Start Predicting Now</a>
      </div>
    </div>
  `,
})
export class FeaturesComponent {
  readonly featureList = [
    {
      icon: 'bi-shield-lock',
      title: 'Role-Based JWT Security',
      desc: 'Separate Student and Administrator workflows backed by bcrypt password hashing and token guards.',
    },
    {
      icon: 'bi-person-vcard',
      title: 'Validated Academic Profiles',
      desc: 'Strict range validation aligned with GRE (260–340), TOEFL (0–120), CGPA (0–10), SOP, LOR, and Research.',
    },
    {
      icon: 'bi-cpu',
      title: 'Persisted Linear Regression',
      desc: 'Generates real predictions from a Joblib-serialized scikit-learn model with per-factor impact breakdowns.',
    },
    {
      icon: 'bi-bullseye',
      title: 'Ambitious / Target / Safer Tiers',
      desc: 'Deterministic compatibility scoring ranks colleges transparently against your stored academic metrics.',
    },
    {
      icon: 'bi-table',
      title: 'Multi-College Comparison',
      desc: 'Compare up to 5 universities side-by-side on GRE, TOEFL, CGPA gaps, courses, and tuition estimates.',
    },
    {
      icon: 'bi-clock-history',
      title: 'Prediction History & Trends',
      desc: 'Review past evaluations chronologically with Chart.js visualizations and improvement guidance.',
    },
  ];
}
