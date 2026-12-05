import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import { SavedCollege } from '../core/models/api.models';
import { CollegeService } from '../core/services/college.service';
import { NotificationService } from '../core/services/notification.service';

@Component({
  selector: 'app-saved-colleges',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, DatePipe],
  template: `
    <div class="container py-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h2 class="section-header-title mb-1">Saved Colleges</h2>
          <p class="small text-muted mb-0">
            Manage your shortlisted universities and launch side-by-side comparisons.
          </p>
        </div>
        @if (savedList().length >= 2) {
          <button type="button" class="btn btn-royal btn-sm" (click)="compareAllSaved()">
            <i class="bi bi-columns-gap me-1"></i>Compare Saved Colleges
          </button>
        }
      </div>

      @if (loading()) {
        <div class="text-center py-5"><div class="spinner-border text-royal"></div></div>
      } @else if (savedList().length === 0) {
        <div class="admit-card p-5 text-center">
          <div class="kpi-icon-box mx-auto mb-3"><i class="bi bi-bookmark"></i></div>
          <h5 class="fw-bold text-navy">No Saved Colleges Yet</h5>
          <p class="small text-muted mb-3">
            Explore recommendations or browse the college directory to bookmark universities here.
          </p>
          <a routerLink="/recommendations" class="btn btn-royal btn-sm">Explore Recommendations</a>
        </div>
      } @else {
        <div class="row g-3">
          @for (item of savedList(); track item.id) {
            <div class="col-md-6 col-lg-4">
              <div class="admit-card p-4 h-100 d-flex flex-column">
                <h5 class="fw-bold text-navy mb-1">{{ item.college.name }}</h5>
                <div class="small text-muted mb-2">
                  {{ item.college.location }}, {{ item.college.country }}
                </div>
                <div class="small text-muted mb-3">
                  Saved on {{ item.created_at | date: 'mediumDate' }}
                </div>

                <div class="bg-light rounded-3 p-2 small mb-3">
                  <div class="d-flex justify-content-between">
                    <span class="text-muted">Min GRE / TOEFL:</span>
                    <span class="fw-semibold text-navy">{{ item.college.min_gre }} / {{ item.college.min_toefl }}</span>
                  </div>
                  <div class="d-flex justify-content-between">
                    <span class="text-muted">Min CGPA:</span>
                    <span class="fw-semibold text-navy">{{ item.college.min_cgpa }}</span>
                  </div>
                  <div class="d-flex justify-content-between">
                    <span class="text-muted">Tuition:</span>
                    <span class="fw-semibold text-navy">
                      {{ item.college.tuition_fee_usd ? (item.college.tuition_fee_usd | currency: 'USD' : 'symbol' : '1.0-0') : 'N/A' }}
                    </span>
                  </div>
                </div>

                <div class="mt-auto d-flex gap-2">
                  <a
                    [routerLink]="['/colleges', item.college.id]"
                    class="btn btn-outline-royal btn-sm flex-grow-1"
                  >
                    View Details
                  </a>
                  <button
                    type="button"
                    class="btn btn-outline-danger btn-sm"
                    (click)="remove(item)"
                  >
                    <i class="bi bi-trash"></i> Remove
                  </button>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class SavedCollegesComponent implements OnInit {
  private readonly collegeService = inject(CollegeService);
  private readonly notify = inject(NotificationService);
  private readonly router = inject(Router);

  readonly loading = signal(true);
  readonly savedList = signal<SavedCollege[]>([]);

  ngOnInit(): void {
    this.collegeService.getSavedColleges().subscribe({
      next: (rows) => {
        this.savedList.set(rows);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.notify.error('Could not load saved colleges.');
      },
    });
  }

  remove(item: SavedCollege): void {
    this.collegeService.removeSavedCollege(item.college_id).subscribe({
      next: () => {
        this.savedList.update((list) => list.filter((x) => x.college_id !== item.college_id));
        this.notify.info(`Removed ${item.college.name}.`);
      },
      error: () => this.notify.error('Failed to remove college.'),
    });
  }

  compareAllSaved(): void {
    const ids = this.savedList()
      .slice(0, 5)
      .map((s) => s.college_id);
    this.router.navigate(['/compare'], { queryParams: { ids: ids.join(',') } });
  }
}
