import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Chart, registerables } from 'chart.js';

import { PredictionResult } from '../core/models/api.models';
import { NotificationService } from '../core/services/notification.service';
import { PredictionService } from '../core/services/prediction.service';

Chart.register(...registerables);
Chart.defaults.animation = false;

@Component({
  selector: 'app-prediction-results',
  standalone: true,
  imports: [RouterLink, DecimalPipe, DatePipe],
  template: `
    <div class="container py-4">
      @if (loading()) {
        <div class="text-center py-5">
          <div class="spinner-border text-royal"></div>
          <p class="small text-muted mt-2">Loading prediction report...</p>
        </div>
      } @else if (result(); as r) {
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <div>
            <h2 class="section-header-title mb-1">Admission Prediction Report #{{ r.id }}</h2>
            <p class="small text-muted mb-0">
              Generated on {{ r.created_at | date: 'medium' }} • Model v{{ r.model_version }}
            </p>
          </div>
          <div class="d-flex gap-2">
            <a routerLink="/predict" class="btn btn-outline-royal btn-sm">Run Another Prediction</a>
            <a routerLink="/recommendations" class="btn btn-royal btn-sm">
              View Matching Colleges <i class="bi bi-arrow-right ms-1"></i>
            </a>
          </div>
        </div>

        <div class="row g-4 mb-4">
          <!-- Gauge Card -->
          <div class="col-lg-5">
            <div class="admit-card p-4 text-center h-100">
              <h5 class="fw-bold text-navy mb-3">Estimated Admission Probability</h5>
              <div class="mx-auto position-relative" style="width: 220px; height: 220px">
                <canvas #gaugeCanvas></canvas>
                <div
                  class="position-absolute top-50 start-50 translate-middle text-center"
                  style="pointer-events: none"
                >
                  <div class="display-6 fw-bold text-navy">{{ r.predicted_percentage | number: '1.1-1' }}%</div>
                  <div class="small text-muted">Probability</div>
                </div>
              </div>
              <div class="mt-3">
                <span
                  class="badge px-3 py-2 fs-6"
                  [class.badge-soft-success]="r.chance_category === 'Higher estimated chance'"
                  [class.badge-soft-warning]="r.chance_category === 'Moderate estimated chance'"
                  [class.badge-soft-danger]="r.chance_category === 'Lower estimated chance'"
                >
                  {{ r.chance_category }}
                </span>
              </div>
              <p class="small text-muted mt-3 mb-0">
                <i class="bi bi-exclamation-circle me-1"></i>{{ r.disclaimer }}
              </p>
            </div>
          </div>

          <!-- Profile Summary + Explanation -->
          <div class="col-lg-7">
            <div class="admit-card p-4 h-100">
              <h5 class="fw-bold text-navy mb-3">Submitted Academic Inputs</h5>
              <div class="row g-2 mb-4">
                <div class="col-4 col-md-3">
                  <div class="p-2 bg-light rounded-3 text-center">
                    <div class="small text-muted">GRE</div>
                    <div class="fw-bold text-navy">{{ r.gre_score }}</div>
                  </div>
                </div>
                <div class="col-4 col-md-3">
                  <div class="p-2 bg-light rounded-3 text-center">
                    <div class="small text-muted">TOEFL</div>
                    <div class="fw-bold text-navy">{{ r.toefl_score }}</div>
                  </div>
                </div>
                <div class="col-4 col-md-3">
                  <div class="p-2 bg-light rounded-3 text-center">
                    <div class="small text-muted">CGPA</div>
                    <div class="fw-bold text-navy">{{ r.cgpa }}</div>
                  </div>
                </div>
                <div class="col-4 col-md-3">
                  <div class="p-2 bg-light rounded-3 text-center">
                    <div class="small text-muted">Univ Rating</div>
                    <div class="fw-bold text-navy">{{ r.university_rating }} / 5</div>
                  </div>
                </div>
                <div class="col-4 col-md-4">
                  <div class="p-2 bg-light rounded-3 text-center">
                    <div class="small text-muted">SOP</div>
                    <div class="fw-bold text-navy">{{ r.sop }} / 5</div>
                  </div>
                </div>
                <div class="col-4 col-md-4">
                  <div class="p-2 bg-light rounded-3 text-center">
                    <div class="small text-muted">LOR</div>
                    <div class="fw-bold text-navy">{{ r.lor }} / 5</div>
                  </div>
                </div>
                <div class="col-12 col-md-4">
                  <div class="p-2 bg-light rounded-3 text-center">
                    <div class="small text-muted">Research</div>
                    <div class="fw-bold text-navy">{{ r.research ? 'Yes' : 'No' }}</div>
                  </div>
                </div>
              </div>

              <h6 class="fw-bold text-navy">Model Explanation</h6>
              <p class="small text-muted mb-3">{{ r.explanation }}</p>

              <h6 class="fw-bold text-navy">Recommendations for Improvement</h6>
              <ul class="small text-muted ps-3 mb-0">
                @for (rec of r.recommendations; track rec) {
                  <li class="mb-1">{{ rec }}</li>
                }
              </ul>
            </div>
          </div>
        </div>

        <!-- Factor Contribution Chart -->
        <div class="admit-card p-4">
          <h5 class="fw-bold text-navy mb-1">Feature Contribution vs. Dataset Averages</h5>
          <p class="small text-muted mb-3">
            Shows how each input shifted your predicted probability relative to the historical dataset mean.
          </p>
          <div style="height: 260px">
            <canvas #impactCanvas></canvas>
          </div>
        </div>
      }
    </div>
  `,
})
export class PredictionResultsComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly predictionService = inject(PredictionService);
  private readonly notify = inject(NotificationService);

  readonly loading = signal(true);
  readonly result = signal<PredictionResult | null>(null);

  @ViewChild('gaugeCanvas') gaugeCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('impactCanvas') impactCanvas?: ElementRef<HTMLCanvasElement>;

  private gaugeChart?: Chart;
  private impactChart?: Chart;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.loading.set(false);
      return;
    }

    this.predictionService.getById(id).subscribe({
      next: (data) => {
        this.result.set(data);
        this.loading.set(false);
        setTimeout(() => this.renderCharts(data), 0);
      },
      error: (err) => {
        this.loading.set(false);
        this.notify.error(err?.error?.detail || 'Prediction not found.');
      },
    });
  }

  ngOnDestroy(): void {
    this.gaugeChart?.destroy();
    this.impactChart?.destroy();
  }

  private renderCharts(res: PredictionResult): void {
    this.gaugeChart?.destroy();
    this.impactChart?.destroy();

    if (this.gaugeCanvas?.nativeElement) {
      const pct = res.predicted_percentage;
      const color =
        pct >= 75 ? '#0f766e' : pct >= 55 ? '#1e4fd6' : '#be123c';

      this.gaugeChart = new Chart(this.gaugeCanvas.nativeElement, {
        type: 'doughnut',
        data: {
          labels: ['Estimated Chance', 'Remaining'],
          datasets: [
            {
              data: [pct, Math.max(0, 100 - pct)],
              backgroundColor: [color, '#e2e8f0'],
              borderWidth: 0,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '74%',
          plugins: { legend: { display: false }, tooltip: { enabled: true } },
        },
      });
    }

    if (this.impactCanvas?.nativeElement && res.factor_impacts.length > 0) {
      this.impactChart = new Chart(this.impactCanvas.nativeElement, {
        type: 'bar',
        data: {
          labels: res.factor_impacts.map((f) => f.feature),
          datasets: [
            {
              label: 'Probability Shift vs. Mean (%)',
              data: res.factor_impacts.map((f) => Number((f.relative_impact * 100).toFixed(2))),
              backgroundColor: res.factor_impacts.map((f) =>
                f.relative_impact >= 0 ? '#1e4fd6' : '#be123c',
              ),
              borderRadius: 6,
            },
          ],
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
        },
      });
    }
  }
}
