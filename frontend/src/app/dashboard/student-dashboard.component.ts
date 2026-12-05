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
import { RouterLink } from '@angular/router';
import { Chart, registerables } from 'chart.js';

import { StudentDashboard } from '../core/models/api.models';
import { NotificationService } from '../core/services/notification.service';
import { StudentService } from '../core/services/student.service';

Chart.register(...registerables);
Chart.defaults.animation = false;

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  template: `
    <div class="container py-4">
      @if (loading()) {
        <div class="text-center py-5">
          <div class="spinner-border text-royal"></div>
          <p class="text-muted small mt-2">Loading your admission dashboard...</p>
        </div>
      } @else if (dashboard(); as d) {
        <!-- A. Welcome Section -->
        <div class="admit-card bg-royal-gradient text-white p-4 p-md-4 mb-4 border-0">
          <div class="row align-items-center g-3">
            <div class="col-lg-8">
              <span class="badge bg-white bg-opacity-25 text-white mb-2">Student Portal</span>
              <h2 class="fw-bold mb-1">Welcome back, {{ d.student_name }}</h2>
              <p class="text-white-50 mb-0 small">
                Track your graduate admission readiness, run ML predictions, and compare matched universities.
              </p>
            </div>
            <div class="col-lg-4">
              <div class="bg-white bg-opacity-10 rounded-3 p-3">
                <div class="d-flex justify-content-between small fw-semibold mb-1">
                  <span>Academic Profile Completion</span>
                  <span>{{ d.profile_completion_percentage }}%</span>
                </div>
                <div class="progress bg-white bg-opacity-25" style="height: 8px">
                  <div
                    class="progress-bar bg-white"
                    [style.width.%]="d.profile_completion_percentage"
                  ></div>
                </div>
                @if (!d.is_profile_complete) {
                  <a routerLink="/profile" class="text-white small d-inline-block mt-2">
                    Complete your profile <i class="bi bi-arrow-right"></i>
                  </a>
                }
              </div>
            </div>
          </div>
        </div>

        <!-- B. Admission Overview KPIs -->
        <div class="row g-3 mb-4">
          <div class="col-sm-6 col-lg-3">
            <div class="admit-card p-3 h-100">
              <div class="d-flex justify-content-between align-items-start">
                <div>
                  <div class="small text-muted">Latest Prediction</div>
                  <div class="fs-3 fw-bold text-navy mt-1">
                    @if (d.latest_predicted_probability !== null) {
                      {{ d.latest_predicted_probability * 100 | number: '1.1-1' }}%
                    } @else {
                      —
                    }
                  </div>
                  <div class="small text-muted">
                    {{ d.latest_chance_category || 'No prediction yet' }}
                  </div>
                </div>
                <div class="kpi-icon-box"><i class="bi bi-percent"></i></div>
              </div>
            </div>
          </div>

          <div class="col-sm-6 col-lg-3">
            <div class="admit-card p-3 h-100">
              <div class="d-flex justify-content-between align-items-start">
                <div>
                  <div class="small text-muted">Predictions Run</div>
                  <div class="fs-3 fw-bold text-navy mt-1">{{ d.total_predictions }}</div>
                  <div class="small text-muted">Saved evaluations</div>
                </div>
                <div class="kpi-icon-box"><i class="bi bi-cpu"></i></div>
              </div>
            </div>
          </div>

          <div class="col-sm-6 col-lg-3">
            <div class="admit-card p-3 h-100">
              <div class="d-flex justify-content-between align-items-start">
                <div>
                  <div class="small text-muted">Saved Colleges</div>
                  <div class="fs-3 fw-bold text-navy mt-1">{{ d.saved_colleges_count }}</div>
                  <div class="small text-muted">Shortlisted options</div>
                </div>
                <div class="kpi-icon-box"><i class="bi bi-bookmark-check"></i></div>
              </div>
            </div>
          </div>

          <div class="col-sm-6 col-lg-3">
            <div class="admit-card p-3 h-100">
              <div class="d-flex justify-content-between align-items-start">
                <div>
                  <div class="small text-muted">Profile Status</div>
                  <div class="fs-4 fw-bold mt-1" [class.text-success]="d.is_profile_complete" [class.text-warning]="!d.is_profile_complete">
                    {{ d.is_profile_complete ? 'Complete' : 'Incomplete' }}
                  </div>
                  <div class="small text-muted">{{ d.profile_completion_percentage }}% ready</div>
                </div>
                <div class="kpi-icon-box"><i class="bi bi-person-check"></i></div>
              </div>
            </div>
          </div>
        </div>

        <!-- C. Academic Profile Summary & D. Quick Actions -->
        <div class="row g-4 mb-4">
          <div class="col-lg-8">
            <div class="admit-card p-4 h-100">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <h5 class="fw-bold text-navy mb-0">Academic Profile Summary</h5>
                <a routerLink="/profile" class="btn btn-outline-royal btn-sm">
                  <i class="bi bi-pencil me-1"></i>Edit Profile
                </a>
              </div>
              <div class="row g-3">
                <div class="col-6 col-md-4">
                  <div class="p-3 bg-light rounded-3">
                    <div class="small text-muted">GRE Score</div>
                    <div class="fs-5 fw-bold text-navy">{{ d.profile.gre_score ?? '—' }} <span class="small fw-normal text-muted">/ 340</span></div>
                  </div>
                </div>
                <div class="col-6 col-md-4">
                  <div class="p-3 bg-light rounded-3">
                    <div class="small text-muted">TOEFL Score</div>
                    <div class="fs-5 fw-bold text-navy">{{ d.profile.toefl_score ?? '—' }} <span class="small fw-normal text-muted">/ 120</span></div>
                  </div>
                </div>
                <div class="col-6 col-md-4">
                  <div class="p-3 bg-light rounded-3">
                    <div class="small text-muted">CGPA</div>
                    <div class="fs-5 fw-bold text-navy">{{ d.profile.cgpa ?? '—' }} <span class="small fw-normal text-muted">/ 10</span></div>
                  </div>
                </div>
                <div class="col-6 col-md-4">
                  <div class="p-3 bg-light rounded-3">
                    <div class="small text-muted">University Rating</div>
                    <div class="fs-5 fw-bold text-navy">{{ d.profile.university_rating ?? '—' }} <span class="small fw-normal text-muted">/ 5</span></div>
                  </div>
                </div>
                <div class="col-6 col-md-4">
                  <div class="p-3 bg-light rounded-3">
                    <div class="small text-muted">SOP / LOR</div>
                    <div class="fs-5 fw-bold text-navy">
                      {{ d.profile.sop ?? '—' }} / {{ d.profile.lor ?? '—' }}
                    </div>
                  </div>
                </div>
                <div class="col-6 col-md-4">
                  <div class="p-3 bg-light rounded-3">
                    <div class="small text-muted">Research Experience</div>
                    <div class="fs-5 fw-bold text-navy">
                      @if (d.profile.research === true) {
                        Yes
                      } @else if (d.profile.research === false) {
                        No
                      } @else {
                        —
                      }
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-lg-4">
            <div class="admit-card p-4 h-100">
              <h5 class="fw-bold text-navy mb-3">Quick Actions</h5>
              <div class="d-grid gap-2">
                <a routerLink="/predict" class="btn btn-royal text-start d-flex justify-content-between align-items-center">
                  <span><i class="bi bi-cpu me-2"></i>Predict Admission Chances</span>
                  <i class="bi bi-chevron-right"></i>
                </a>
                <a routerLink="/profile" class="btn btn-outline-royal text-start d-flex justify-content-between align-items-center">
                  <span><i class="bi bi-person-lines-fill me-2"></i>Complete Academic Profile</span>
                  <i class="bi bi-chevron-right"></i>
                </a>
                <a routerLink="/recommendations" class="btn btn-outline-secondary text-start d-flex justify-content-between align-items-center">
                  <span><i class="bi bi-building-check me-2"></i>Explore Recommended Colleges</span>
                  <i class="bi bi-chevron-right"></i>
                </a>
                <a routerLink="/history" class="btn btn-outline-secondary text-start d-flex justify-content-between align-items-center">
                  <span><i class="bi bi-clock-history me-2"></i>View Prediction History</span>
                  <i class="bi bi-chevron-right"></i>
                </a>
              </div>
            </div>
          </div>
        </div>

        <!-- E. Analytics Charts -->
        <div class="row g-4">
          <div class="col-lg-6">
            <div class="admit-card p-4 h-100">
              <h5 class="fw-bold text-navy mb-1">Academic Scores vs. Dataset Average</h5>
              <p class="small text-muted mb-3">Normalized to 100% scale for visual comparison</p>
              <div style="height: 260px">
                <canvas #scoreCanvas></canvas>
              </div>
            </div>
          </div>
          <div class="col-lg-6">
            <div class="admit-card p-4 h-100">
              <h5 class="fw-bold text-navy mb-1">Prediction Probability Trend</h5>
              <p class="small text-muted mb-3">Chronological admission probability estimates</p>
              @if (d.prediction_history_chart.length > 0) {
                <div style="height: 260px">
                  <canvas #trendCanvas></canvas>
                </div>
              } @else {
                <div class="text-center py-5 text-muted small">
                  <i class="bi bi-graph-up fs-2 d-block mb-2 text-royal"></i>
                  Run your first prediction to populate your admission trend chart.
                  <div class="mt-3">
                    <a routerLink="/predict" class="btn btn-royal btn-sm">Run Prediction</a>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class StudentDashboardComponent implements OnInit, OnDestroy {
  private readonly studentService = inject(StudentService);
  private readonly notify = inject(NotificationService);

  readonly loading = signal(true);
  readonly dashboard = signal<StudentDashboard | null>(null);

  @ViewChild('scoreCanvas') scoreCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('trendCanvas') trendCanvas?: ElementRef<HTMLCanvasElement>;

  private scoreChart?: Chart;
  private trendChart?: Chart;

  ngOnInit(): void {
    this.studentService.getDashboard().subscribe({
      next: (data) => {
        this.dashboard.set(data);
        this.loading.set(false);
        setTimeout(() => this.renderCharts(data), 0);
      },
      error: (err) => {
        this.loading.set(false);
        this.notify.error(err?.error?.detail || 'Failed to load dashboard data.');
      },
    });
  }

  ngOnDestroy(): void {
    this.scoreChart?.destroy();
    this.trendChart?.destroy();
  }

  private renderCharts(data: StudentDashboard): void {
    this.scoreChart?.destroy();
    this.trendChart?.destroy();

    if (this.scoreCanvas?.nativeElement) {
      const p = data.profile;
      const avg = data.dataset_averages;
      const studentNorm = [
        p.gre_score ? (p.gre_score / 340) * 100 : 0,
        p.toefl_score ? (p.toefl_score / 120) * 100 : 0,
        p.cgpa ? (p.cgpa / 10) * 100 : 0,
        p.sop ? (p.sop / 5) * 100 : 0,
        p.lor ? (p.lor / 5) * 100 : 0,
      ];
      const avgNorm = [
        (avg.gre_score / 340) * 100,
        (avg.toefl_score / 120) * 100,
        (avg.cgpa / 10) * 100,
        (avg.sop / 5) * 100,
        (avg.lor / 5) * 100,
      ];

      this.scoreChart = new Chart(this.scoreCanvas.nativeElement, {
        type: 'bar',
        data: {
          labels: ['GRE', 'TOEFL', 'CGPA', 'SOP', 'LOR'],
          datasets: [
            {
              label: 'Your Profile (%)',
              data: studentNorm.map((v) => Number(v.toFixed(1))),
              backgroundColor: '#1e4fd6',
              borderRadius: 6,
            },
            {
              label: 'Dataset Mean (%)',
              data: avgNorm.map((v) => Number(v.toFixed(1))),
              backgroundColor: '#cbd5e1',
              borderRadius: 6,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: { y: { beginAtZero: true, max: 100 } },
        },
      });
    }

    if (this.trendCanvas?.nativeElement && data.prediction_history_chart.length > 0) {
      const labels = data.prediction_history_chart.map((_, i) => `Run #${i + 1}`);
      const values = data.prediction_history_chart.map((pt) =>
        Number((pt.predicted_probability * 100).toFixed(1)),
      );

      this.trendChart = new Chart(this.trendCanvas.nativeElement, {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: 'Estimated Probability (%)',
              data: values,
              borderColor: '#1e4fd6',
              backgroundColor: 'rgba(30, 79, 214, 0.12)',
              fill: true,
              tension: 0.3,
              pointRadius: 4,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: { y: { beginAtZero: true, max: 100 } },
        },
      });
    }
  }
}
