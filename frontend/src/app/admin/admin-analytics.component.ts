import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Chart, registerables } from 'chart.js';

import { AdminStatistics } from '../core/models/api.models';
import { AdminService } from '../core/services/admin.service';
import { NotificationService } from '../core/services/notification.service';

Chart.register(...registerables);
Chart.defaults.animation = false;

@Component({
  selector: 'app-admin-analytics',
  standalone: true,
  imports: [DecimalPipe],
  template: `
    <div class="container py-4">
      <div class="mb-4">
        <h2 class="section-header-title mb-1">Platform &amp; ML Analytics</h2>
        <p class="small text-muted mb-0">
          Real-time statistics aggregated from SQL database records and persisted ML model evaluation.
        </p>
      </div>

      @if (loading()) {
        <div class="text-center py-5"><div class="spinner-border text-royal"></div></div>
      } @else if (stats(); as s) {
        <!-- ML Metrics Row -->
        <div class="admit-card p-4 mb-4">
          <h5 class="fw-bold text-navy mb-3">Trained Linear Regression Model Metrics (Test Split)</h5>
          <div class="row g-3">
            <div class="col-6 col-md-3">
              <div class="p-3 bg-light rounded-3">
                <div class="small text-muted">MAE</div>
                <div class="fs-4 fw-bold text-navy">{{ s.ml_metrics['mae'] | number: '1.4-4' }}</div>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="p-3 bg-light rounded-3">
                <div class="small text-muted">MSE</div>
                <div class="fs-4 fw-bold text-navy">{{ s.ml_metrics['mse'] | number: '1.4-4' }}</div>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="p-3 bg-light rounded-3">
                <div class="small text-muted">RMSE</div>
                <div class="fs-4 fw-bold text-navy">{{ s.ml_metrics['rmse'] | number: '1.4-4' }}</div>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="p-3 bg-light rounded-3">
                <div class="small text-muted">R² Score</div>
                <div class="fs-4 fw-bold text-royal">{{ s.ml_metrics['r2_score'] | number: '1.4-4' }}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="row g-4 mb-4">
          <div class="col-lg-6">
            <div class="admit-card p-4 h-100">
              <h5 class="fw-bold text-navy mb-3">Prediction Category Distribution</h5>
              <div style="height: 260px">
                <canvas #chanceCanvas></canvas>
              </div>
            </div>
          </div>
          <div class="col-lg-6">
            <div class="admit-card p-4 h-100">
              <h5 class="fw-bold text-navy mb-3">Colleges by Country</h5>
              <div style="height: 260px">
                <canvas #countryCanvas></canvas>
              </div>
            </div>
          </div>
        </div>

        <div class="row g-4">
          <div class="col-lg-6">
            <div class="admit-card p-4 h-100">
              <h5 class="fw-bold text-navy mb-3">Average Student Profile Scores</h5>
              <div class="row g-3">
                <div class="col-4">
                  <div class="p-3 bg-light rounded-3 text-center">
                    <div class="small text-muted">Avg GRE</div>
                    <div class="fs-4 fw-bold text-navy">{{ s.average_student_scores.gre_score ?? '—' }}</div>
                  </div>
                </div>
                <div class="col-4">
                  <div class="p-3 bg-light rounded-3 text-center">
                    <div class="small text-muted">Avg TOEFL</div>
                    <div class="fs-4 fw-bold text-navy">{{ s.average_student_scores.toefl_score ?? '—' }}</div>
                  </div>
                </div>
                <div class="col-4">
                  <div class="p-3 bg-light rounded-3 text-center">
                    <div class="small text-muted">Avg CGPA</div>
                    <div class="fs-4 fw-bold text-navy">{{ s.average_student_scores.cgpa ?? '—' }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-lg-6">
            <div class="admit-card p-4 h-100">
              <h5 class="fw-bold text-navy mb-3">Most Saved Colleges</h5>
              @if (s.top_saved_colleges.length === 0) {
                <p class="small text-muted mb-0">No colleges have been bookmarked by students yet.</p>
              } @else {
                <ul class="list-group list-group-flush">
                  @for (row of s.top_saved_colleges; track row.name) {
                    <li class="list-group-item d-flex justify-content-between align-items-center px-0">
                      <span class="fw-medium text-navy">{{ row.name }}</span>
                      <span class="badge badge-soft-royal">{{ row.saves }} saves</span>
                    </li>
                  }
                </ul>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class AdminAnalyticsComponent implements OnInit, OnDestroy {
  private readonly adminService = inject(AdminService);
  private readonly notify = inject(NotificationService);

  readonly loading = signal(true);
  readonly stats = signal<AdminStatistics | null>(null);

  @ViewChild('chanceCanvas') chanceCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('countryCanvas') countryCanvas?: ElementRef<HTMLCanvasElement>;

  private chanceChart?: Chart;
  private countryChart?: Chart;

  ngOnInit(): void {
    this.adminService.getStatistics().subscribe({
      next: (res) => {
        this.stats.set(res);
        this.loading.set(false);
        setTimeout(() => this.renderCharts(res), 0);
      },
      error: () => {
        this.loading.set(false);
        this.notify.error('Failed to load platform analytics.');
      },
    });
  }

  ngOnDestroy(): void {
    this.chanceChart?.destroy();
    this.countryChart?.destroy();
  }

  private renderCharts(s: AdminStatistics): void {
    this.chanceChart?.destroy();
    this.countryChart?.destroy();

    if (this.chanceCanvas?.nativeElement) {
      const labels = Object.keys(s.chance_distribution);
      const values = Object.values(s.chance_distribution);
      this.chanceChart = new Chart(this.chanceCanvas.nativeElement, {
        type: 'doughnut',
        data: {
          labels: labels.length ? labels : ['No predictions yet'],
          datasets: [
            {
              data: values.length ? values : [1],
              backgroundColor: labels.length
                ? ['#0f766e', '#1e4fd6', '#be123c']
                : ['#e2e8f0'],
            },
          ],
        },
        options: { animation: false, responsive: true, maintainAspectRatio: false },
      });
    }

    if (this.countryCanvas?.nativeElement) {
      const labels = Object.keys(s.colleges_by_country);
      const values = Object.values(s.colleges_by_country);
      this.countryChart = new Chart(this.countryCanvas.nativeElement, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: 'Universities',
              data: values,
              backgroundColor: '#1e4fd6',
              borderRadius: 6,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
        },
      });
    }
  }
}
