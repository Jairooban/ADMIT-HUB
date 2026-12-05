import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { College } from '../core/models/api.models';
import { CollegeService } from '../core/services/college.service';
import { NotificationService } from '../core/services/notification.service';

@Component({
  selector: 'app-college-detail',
  standalone: true,
  imports: [RouterLink, CurrencyPipe],
  template: `
    <div class="container py-4">
      @if (loading()) {
        <div class="text-center py-5"><div class="spinner-border text-royal"></div></div>
      } @else if (college(); as c) {
        <div class="mb-3">
          <a routerLink="/colleges" class="text-royal small text-decoration-none">
            <i class="bi bi-arrow-left me-1"></i>Back to Colleges
          </a>
        </div>

        <div class="admit-card p-4 p-md-5 mb-4">
          <div class="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">
            <div>
              <span
                class="badge mb-2"
                [class.badge-soft-success]="c.is_verified"
                [class.bg-light]="!c.is_verified"
                [class.text-muted]="!c.is_verified"
              >
                {{ c.data_source_label }}
              </span>
              <h2 class="section-header-title mb-1">{{ c.name }}</h2>
              <div class="text-muted small">
                <i class="bi bi-geo-alt me-1"></i>{{ c.location }}, {{ c.country }}
              </div>
            </div>

            <div class="d-flex gap-2">
              <a
                [href]="c.website"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-outline-royal btn-sm"
              >
                <i class="bi bi-box-arrow-up-right me-1"></i>Official Website
              </a>
              <button
                type="button"
                class="btn btn-sm"
                [class.btn-royal]="!c.is_saved"
                [class.btn-outline-secondary]="c.is_saved"
                (click)="toggleSave(c)"
              >
                <i class="bi bi-bookmark me-1"></i>{{ c.is_saved ? 'Saved' : 'Save College' }}
              </button>
            </div>
          </div>

          <p class="text-muted">{{ c.description }}</p>

          <div class="row g-3 my-3">
            <div class="col-6 col-md-3">
              <div class="p-3 bg-light rounded-3">
                <div class="small text-muted">Minimum GRE</div>
                <div class="fs-4 fw-bold text-navy">{{ c.min_gre }}</div>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="p-3 bg-light rounded-3">
                <div class="small text-muted">Minimum TOEFL</div>
                <div class="fs-4 fw-bold text-navy">{{ c.min_toefl }}</div>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="p-3 bg-light rounded-3">
                <div class="small text-muted">Minimum CGPA</div>
                <div class="fs-4 fw-bold text-navy">{{ c.min_cgpa }} / 10</div>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="p-3 bg-light rounded-3">
                <div class="small text-muted">Tuition (Annual)</div>
                <div class="fs-5 fw-bold text-navy">
                  {{ c.tuition_fee_usd ? (c.tuition_fee_usd | currency: 'USD' : 'symbol' : '1.0-0') : 'N/A' }}
                </div>
              </div>
            </div>
          </div>

          @if (c.tuition_notes) {
            <p class="small text-muted mb-0">
              <i class="bi bi-info-circle me-1"></i>{{ c.tuition_notes }}
            </p>
          }
        </div>

        <div class="admit-card p-4">
          <h5 class="fw-bold text-navy mb-3">Available Graduate Courses</h5>
          @if (c.courses.length === 0) {
            <p class="text-muted small mb-0">No course listings added yet for this college.</p>
          } @else {
            <div class="table-responsive">
              <table class="table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Program Name</th>
                    <th>Degree</th>
                    <th>Duration</th>
                    <th>Estimated Tuition</th>
                  </tr>
                </thead>
                <tbody>
                  @for (course of c.courses; track course.id) {
                    <tr>
                      <td class="fw-semibold text-navy">{{ course.name }}</td>
                      <td><span class="badge badge-soft-royal">{{ course.degree_level }}</span></td>
                      <td>{{ course.duration_months }} months</td>
                      <td>
                        {{ course.tuition_fee_usd ? (course.tuition_fee_usd | currency: 'USD' : 'symbol' : '1.0-0') : 'See university portal' }}
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class CollegeDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly collegeService = inject(CollegeService);
  private readonly notify = inject(NotificationService);

  readonly loading = signal(true);
  readonly college = signal<College | null>(null);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.collegeService.getCollege(id).subscribe({
      next: (c) => {
        this.college.set(c);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.notify.error('College not found.');
      },
    });
  }

  toggleSave(c: College): void {
    if (c.is_saved) {
      this.collegeService.removeSavedCollege(c.id).subscribe({
        next: () => {
          c.is_saved = false;
          this.notify.info(`Removed ${c.name} from saved colleges.`);
        },
      });
    } else {
      this.collegeService.saveCollege(c.id).subscribe({
        next: () => {
          c.is_saved = true;
          this.notify.success(`Saved ${c.name}.`);
        },
      });
    }
  }
}
