import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import { CollegeRecommendationItem, RecommendationsResponse } from '../core/models/api.models';
import { CollegeService } from '../core/services/college.service';
import { NotificationService } from '../core/services/notification.service';

@Component({
  selector: 'app-recommendations',
  standalone: true,
  imports: [RouterLink, CurrencyPipe],
  template: `
    <div class="container py-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h2 class="section-header-title mb-1">Recommended Colleges</h2>
          <p class="small text-muted mb-0">
            Categorized transparently into Ambitious, Target, and Safer Options based on your academic metrics.
          </p>
        </div>
        @if (compareSelection().length >= 2) {
          <button type="button" class="btn btn-royal btn-sm" (click)="goCompare()">
            <i class="bi bi-columns-gap me-1"></i>Compare Selected ({{ compareSelection().length }})
          </button>
        }
      </div>

      @if (loading()) {
        <div class="text-center py-5">
          <div class="spinner-border text-royal"></div>
        </div>
      } @else if (data(); as rec) {
        @if (!rec.has_profile) {
          <div class="admit-card p-4 p-md-5 text-center">
            <div class="kpi-icon-box mx-auto mb-3"><i class="bi bi-person-exclamation"></i></div>
            <h4 class="fw-bold text-navy">Complete Your Academic Profile First</h4>
            <p class="text-muted small mx-auto" style="max-width: 520px">
              To match you accurately against university GRE, TOEFL, and CGPA requirements, please
              save your academic profile or run an admission prediction.
            </p>
            <div class="d-flex justify-content-center gap-2 mt-3">
              <a routerLink="/profile" class="btn btn-royal">Complete Academic Profile</a>
              <a routerLink="/colleges" class="btn btn-outline-royal">Browse All Colleges</a>
            </div>
          </div>
        } @else {
          <div class="alert alert-light border small text-muted mb-4">
            <i class="bi bi-info-circle text-royal me-2"></i>
            {{ rec.dataset_notice }}
            @if (rec.profile_used; as pu) {
              <span class="ms-2 fw-semibold text-navy">
                (Matched using GRE {{ pu.gre_score }}, TOEFL {{ pu.toefl_score }}, CGPA {{ pu.cgpa }})
              </span>
            }
          </div>

          @for (tier of tiers(rec); track tier.title) {
            <div class="mb-5">
              <div class="d-flex align-items-center gap-2 mb-3">
                <h4 class="fw-bold text-navy mb-0">{{ tier.title }}</h4>
                <span class="badge rounded-pill" [class]="tier.badgeClass">{{ tier.items.length }}</span>
              </div>

              @if (tier.items.length === 0) {
                <div class="admit-card p-4 text-muted small">
                  No colleges fell into this category for your current profile.
                </div>
              } @else {
                <div class="row g-3">
                  @for (item of tier.items; track item.college.id) {
                    <div class="col-md-6 col-lg-4">
                      <div class="admit-card admit-card-hover p-4 h-100 d-flex flex-column">
                        <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                          <div>
                            <h5 class="fw-bold text-navy mb-0">{{ item.college.name }}</h5>
                            <div class="small text-muted">
                              <i class="bi bi-geo-alt me-1"></i>{{ item.college.location }}, {{ item.college.country }}
                            </div>
                          </div>
                          <span class="badge badge-soft-royal px-2 py-1">
                            {{ item.matching_score }}% Match
                          </span>
                        </div>

                        <div class="mb-2">
                          <span
                            class="badge small"
                            [class.badge-soft-success]="item.college.is_verified"
                            [class.bg-light]="!item.college.is_verified"
                            [class.text-muted]="!item.college.is_verified"
                          >
                            {{ item.college.data_source_label }}
                          </span>
                        </div>

                        <p class="small text-muted mb-3">{{ item.compatibility_summary }}</p>

                        <div class="bg-light rounded-3 p-2 mb-3 small">
                          <div class="d-flex justify-content-between">
                            <span class="text-muted">Min GRE / TOEFL:</span>
                            <span class="fw-semibold text-navy">{{ item.college.min_gre }} / {{ item.college.min_toefl }}</span>
                          </div>
                          <div class="d-flex justify-content-between">
                            <span class="text-muted">Min CGPA:</span>
                            <span class="fw-semibold text-navy">{{ item.college.min_cgpa }}</span>
                          </div>
                          <div class="d-flex justify-content-between">
                            <span class="text-muted">Tuition (est.):</span>
                            <span class="fw-semibold text-navy">
                              {{ item.college.tuition_fee_usd ? (item.college.tuition_fee_usd | currency: 'USD' : 'symbol' : '1.0-0') : 'N/A' }}
                            </span>
                          </div>
                        </div>

                        @if (item.requirement_gaps.length > 0) {
                          <ul class="small text-danger ps-3 mb-3">
                            @for (gap of item.requirement_gaps; track gap) {
                              <li>{{ gap }}</li>
                            }
                          </ul>
                        }

                        <div class="mt-auto pt-2 d-flex flex-wrap gap-2">
                          <a
                            [routerLink]="['/colleges', item.college.id]"
                            class="btn btn-outline-royal btn-sm flex-grow-1"
                          >
                            Details
                          </a>
                          <button
                            type="button"
                            class="btn btn-sm"
                            [class.btn-royal]="!item.college.is_saved"
                            [class.btn-outline-secondary]="item.college.is_saved"
                            (click)="toggleSave(item)"
                          >
                            <i
                              class="bi"
                              [class.bi-bookmark]="!item.college.is_saved"
                              [class.bi-bookmark-check-fill]="item.college.is_saved"
                            ></i>
                            {{ item.college.is_saved ? 'Saved' : 'Save' }}
                          </button>
                          <button
                            type="button"
                            class="btn btn-sm"
                            [class.btn-dark]="isSelected(item.college.id)"
                            [class.btn-outline-secondary]="!isSelected(item.college.id)"
                            (click)="toggleCompare(item.college.id)"
                          >
                            {{ isSelected(item.college.id) ? 'Selected' : 'Compare' }}
                          </button>
                        </div>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          }
        }
      }
    </div>
  `,
})
export class RecommendationsComponent implements OnInit {
  private readonly collegeService = inject(CollegeService);
  private readonly notify = inject(NotificationService);
  private readonly router = inject(Router);

  readonly loading = signal(true);
  readonly data = signal<RecommendationsResponse | null>(null);
  readonly compareSelection = signal<number[]>([]);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.collegeService.getRecommendations().subscribe({
      next: (res) => {
        this.data.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.notify.error(err?.error?.detail || 'Failed to load recommendations.');
      },
    });
  }

  tiers(rec: RecommendationsResponse): {
    title: string;
    badgeClass: string;
    items: CollegeRecommendationItem[];
  }[] {
    return [
      { title: 'Target Colleges', badgeClass: 'badge-soft-royal', items: rec.target },
      { title: 'Safer Options', badgeClass: 'badge-soft-success', items: rec.safer },
      { title: 'Ambitious Colleges', badgeClass: 'badge-soft-warning', items: rec.ambitious },
    ];
  }

  toggleSave(item: CollegeRecommendationItem): void {
    if (item.college.is_saved) {
      this.collegeService.removeSavedCollege(item.college.id).subscribe({
        next: () => {
          item.college.is_saved = false;
          this.notify.info(`Removed ${item.college.name} from saved colleges.`);
        },
        error: () => this.notify.error('Could not remove saved college.'),
      });
    } else {
      this.collegeService.saveCollege(item.college.id).subscribe({
        next: () => {
          item.college.is_saved = true;
          this.notify.success(`Saved ${item.college.name}.`);
        },
        error: () => this.notify.error('Could not save college.'),
      });
    }
  }

  isSelected(id: number): boolean {
    return this.compareSelection().includes(id);
  }

  toggleCompare(id: number): void {
    const current = this.compareSelection();
    if (current.includes(id)) {
      this.compareSelection.set(current.filter((x) => x !== id));
    } else if (current.length < 5) {
      this.compareSelection.set([...current, id]);
    } else {
      this.notify.info('You can compare up to 5 colleges at once.');
    }
  }

  goCompare(): void {
    this.router.navigate(['/compare'], {
      queryParams: { ids: this.compareSelection().join(',') },
    });
  }
}
