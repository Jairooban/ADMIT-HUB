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
import { RouterLink } from '@angular/router';
import { Chart, registerables } from 'chart.js';

import { PredictionHistoryItem } from '../core/models/api.models';
import { NotificationService } from '../core/services/notification.service';
import { PredictionService } from '../core/services/prediction.service';

Chart.register(...registerables);
Chart.defaults.animation = false;

@Component({
  selector: 'app-prediction-history',
  standalone: true,
  imports: [RouterLink, DatePipe, DecimalPipe],
  template: `
    <div class="container py-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h2 class="section-header-title mb-1">Prediction History</h2>
          <p class="small text-muted mb-0">
            Review your previous ML admission probability runs and compare readiness over time.
          </p>
        </div>
        <a routerLink="/predict" class="btn btn-royal btn-sm">
          <i class="bi bi-plus-lg me-1"></i>New Prediction
        </a>
      </div>

      @if (loading()) {
        <div class="text-center py-5"><div class="spinner-border text-royal"></div></div>
      } @else if (history().length === 0) {
        <div class="admit-card p-5 text-center">
          <div class="kpi-icon-box mx-auto mb-3"><i class="bi bi-clock-history"></i></div>
          <h5 class="fw-bold text-navy">No Prediction History Yet</h5>
          <p class="small text-muted mb-3">
            Run an admission prediction to start tracking your progress over time.
          </p>
          <a routerLink="/predict" class="btn btn-royal btn-sm">Run First Prediction</a>
        </div>
      } @else {
        <div class="admit-card p-4 mb-4">
          <h5 class="fw-bold text-navy mb-3">Probability Progression Over Time</h5>
          <div style="height: 240px">
            <canvas #historyChart></canvas>
          </div>
        </div>

        <div class="admit-card p-0 overflow-hidden">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>GRE</th>
                  <th>TOEFL</th>
                  <th>CGPA</th>
                  <th>Rating</th>
                  <th>Research</th>
                  <th>Probability</th>
                  <th>Category</th>
                  <th class="text-end">Report</th>
                </tr>
              </thead>
              <tbody>
                @for (item of history(); track item.id) {
                  <tr>
                    <td class="small">{{ item.created_at | date: 'medium' }}</td>
                    <td>{{ item.gre_score }}</td>
                    <td>{{ item.toefl_score }}</td>
                    <td>{{ item.cgpa }}</td>
                    <td>{{ item.university_rating }}/5</td>
                    <td>{{ item.research ? 'Yes' : 'No' }}</td>
                    <td class="fw-bold text-navy">{{ item.predicted_percentage | number: '1.1-1' }}%</td>
                    <td>
                      <span
                        class="badge"
                        [class.badge-soft-success]="item.chance_category === 'Higher estimated chance'"
                        [class.badge-soft-warning]="item.chance_category === 'Moderate estimated chance'"
                        [class.badge-soft-danger]="item.chance_category === 'Lower estimated chance'"
                      >
                        {{ item.chance_category }}
                      </span>
                    </td>
                    <td class="text-end">
                      <a
                        [routerLink]="['/predict/results', item.id]"
                        class="btn btn-outline-royal btn-sm"
                      >
                        View Details
                      </a>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
  `,
})
export class PredictionHistoryComponent implements OnInit, OnDestroy {
  private readonly predictionService = inject(PredictionService);
  private readonly notify = inject(NotificationService);

  readonly loading = signal(true);
  readonly history = signal<PredictionHistoryItem[]>([]);

  @ViewChild('historyChart') historyChartRef?: ElementRef<HTMLCanvasElement>;
  private chart?: Chart;

  ngOnInit(): void {
    this.predictionService.getHistory().subscribe({
      next: (rows) => {
        this.history.set(rows);
        this.loading.set(false);
        setTimeout(() => this.renderChart(rows), 0);
      },
      error: () => {
        this.loading.set(false);
        this.notify.error('Could not load prediction history.');
      },
    });
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private renderChart(rows: PredictionHistoryItem[]): void {
    this.chart?.destroy();
    if (!this.historyChartRef?.nativeElement || rows.length === 0) return;

    const chronological = [...rows].reverse();
    this.chart = new Chart(this.historyChartRef.nativeElement, {
      type: 'line',
      data: {
        labels: chronological.map((r) => `#${r.id} (GRE ${r.gre_score})`),
        datasets: [
          {
            label: 'Estimated Probability (%)',
            data: chronological.map((r) => r.predicted_percentage),
            borderColor: '#1e4fd6',
            backgroundColor: 'rgba(30, 79, 214, 0.12)',
            fill: true,
            tension: 0.25,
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
