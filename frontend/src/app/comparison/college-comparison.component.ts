import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { College, CompareCollegesResponse } from '../core/models/api.models';
import { CollegeService } from '../core/services/college.service';
import { NotificationService } from '../core/services/notification.service';

@Component({
  selector: 'app-college-comparison',
  standalone: true,
  imports: [RouterLink, CurrencyPipe],
  template: `
    <div class="container py-4">
      <div class="mb-4">
        <h2 class="section-header-title mb-1">College Comparison</h2>
        <p class="small text-muted mb-0">
          Select 2 to 5 universities to compare tuition, courses, admission requirements, and your profile compatibility.
        </p>
      </div>

      <!-- Selection Bar -->
      <div class="admit-card p-4 mb-4">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h6 class="fw-bold text-navy mb-0">Select Colleges to Compare ({{ selectedIds().length }}/5)</h6>
          <button
            type="button"
            class="btn btn-royal btn-sm"
            [disabled]="selectedIds().length < 2 || comparing()"
            (click)="runComparison()"
          >
            @if (comparing()) {
              <span class="spinner-border spinner-border-sm me-1"></span>Comparing...
            } @else {
              Compare Selected Colleges
            }
          </button>
        </div>

        <div class="d-flex flex-wrap gap-2">
          @for (c of allColleges(); track c.id) {
            <button
              type="button"
              class="btn btn-sm"
              [class.btn-royal]="isSelected(c.id)"
              [class.btn-outline-secondary]="!isSelected(c.id)"
              (click)="toggle(c.id)"
            >
              @if (isSelected(c.id)) {
                <i class="bi bi-check-lg me-1"></i>
              }
              {{ c.name }}
            </button>
          }
        </div>
      </div>

      <!-- Comparison Table -->
      @if (comparison(); as cmp) {
        <div class="admit-card p-0 overflow-hidden">
          <div class="table-responsive">
            <table class="table table-bordered align-middle mb-0">
              <thead>
                <tr>
                  <th style="min-width: 190px">Comparison Criteria</th>
                  @for (item of cmp.colleges; track item.college.id) {
                    <th style="min-width: 220px">
                      <a
                        [routerLink]="['/colleges', item.college.id]"
                        class="text-navy text-decoration-none"
                      >
                        {{ item.college.name }}
                      </a>
                    </th>
                  }
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="fw-semibold text-navy bg-light">Country &amp; Location</td>
                  @for (item of cmp.colleges; track item.college.id) {
                    <td>{{ item.college.location }}, {{ item.college.country }}</td>
                  }
                </tr>
                <tr>
                  <td class="fw-semibold text-navy bg-light">Data Source</td>
                  @for (item of cmp.colleges; track item.college.id) {
                    <td>
                      <span
                        class="badge"
                        [class.badge-soft-success]="item.college.is_verified"
                        [class.bg-light]="!item.college.is_verified"
                        [class.text-muted]="!item.college.is_verified"
                      >
                        {{ item.college.data_source_label }}
                      </span>
                    </td>
                  }
                </tr>
                <tr>
                  <td class="fw-semibold text-navy bg-light">Annual Tuition (Est.)</td>
                  @for (item of cmp.colleges; track item.college.id) {
                    <td class="fw-semibold">
                      {{ item.college.tuition_fee_usd ? (item.college.tuition_fee_usd | currency: 'USD' : 'symbol' : '1.0-0') : 'N/A' }}
                    </td>
                  }
                </tr>
                <tr>
                  <td class="fw-semibold text-navy bg-light">Min GRE (Your Diff)</td>
                  @for (item of cmp.colleges; track item.college.id) {
                    <td>
                      {{ item.college.min_gre }}
                      @if (item.gre_difference !== null && item.gre_difference !== undefined) {
                        <span
                          class="ms-1 small fw-semibold"
                          [class.text-success]="item.gre_difference >= 0"
                          [class.text-danger]="item.gre_difference < 0"
                        >
                          ({{ item.gre_difference >= 0 ? '+' : '' }}{{ item.gre_difference }})
                        </span>
                      }
                    </td>
                  }
                </tr>
                <tr>
                  <td class="fw-semibold text-navy bg-light">Min TOEFL (Your Diff)</td>
                  @for (item of cmp.colleges; track item.college.id) {
                    <td>
                      {{ item.college.min_toefl }}
                      @if (item.toefl_difference !== null && item.toefl_difference !== undefined) {
                        <span
                          class="ms-1 small fw-semibold"
                          [class.text-success]="item.toefl_difference >= 0"
                          [class.text-danger]="item.toefl_difference < 0"
                        >
                          ({{ item.toefl_difference >= 0 ? '+' : '' }}{{ item.toefl_difference }})
                        </span>
                      }
                    </td>
                  }
                </tr>
                <tr>
                  <td class="fw-semibold text-navy bg-light">Min CGPA (Your Diff)</td>
                  @for (item of cmp.colleges; track item.college.id) {
                    <td>
                      {{ item.college.min_cgpa }}
                      @if (item.cgpa_difference !== null && item.cgpa_difference !== undefined) {
                        <span
                          class="ms-1 small fw-semibold"
                          [class.text-success]="item.cgpa_difference >= 0"
                          [class.text-danger]="item.cgpa_difference < 0"
                        >
                          ({{ item.cgpa_difference >= 0 ? '+' : '' }}{{ item.cgpa_difference }})
                        </span>
                      }
                    </td>
                  }
                </tr>
                <tr>
                  <td class="fw-semibold text-navy bg-light">Academic Compatibility</td>
                  @for (item of cmp.colleges; track item.college.id) {
                    <td>
                      @if (item.matching_score !== null && item.matching_score !== undefined) {
                        <div class="fw-bold text-royal">{{ item.matching_score }}% Match</div>
                        <div class="small fw-semibold text-navy">{{ item.recommendation_category }}</div>
                      }
                      <div class="small text-muted">{{ item.compatibility_summary }}</div>
                    </td>
                  }
                </tr>
                <tr>
                  <td class="fw-semibold text-navy bg-light">Available Courses</td>
                  @for (item of cmp.colleges; track item.college.id) {
                    <td>
                      <ul class="small ps-3 mb-0">
                        @for (course of item.college.courses; track course.id) {
                          <li>{{ course.name }} ({{ course.degree_level }})</li>
                        }
                      </ul>
                    </td>
                  }
                </tr>
                <tr>
                  <td class="fw-semibold text-navy bg-light">Official Website</td>
                  @for (item of cmp.colleges; track item.college.id) {
                    <td>
                      <a
                        [href]="item.college.website"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="btn btn-outline-royal btn-sm"
                      >
                        Visit Site <i class="bi bi-box-arrow-up-right ms-1"></i>
                      </a>
                    </td>
                  }
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
  `,
})
export class CollegeComparisonComponent implements OnInit {
  private readonly collegeService = inject(CollegeService);
  private readonly route = inject(ActivatedRoute);
  private readonly notify = inject(NotificationService);

  readonly allColleges = signal<College[]>([]);
  readonly selectedIds = signal<number[]>([]);
  readonly comparing = signal(false);
  readonly comparison = signal<CompareCollegesResponse | null>(null);

  ngOnInit(): void {
    const idsParam = this.route.snapshot.queryParamMap.get('ids');
    if (idsParam) {
      const parsed = idsParam
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isFinite(n) && n > 0)
        .slice(0, 5);
      if (parsed.length >= 2) {
        this.selectedIds.set(parsed);
        this.runComparison();
      }
    }

    this.collegeService.listColleges({ page_size: 100 }).subscribe({
      next: (res) => this.allColleges.set(res.items),
      error: () => this.notify.error('Could not load college options.'),
    });
  }

  isSelected(id: number): boolean {
    return this.selectedIds().includes(id);
  }

  toggle(id: number): void {
    const cur = this.selectedIds();
    if (cur.includes(id)) {
      this.selectedIds.set(cur.filter((x) => x !== id));
    } else if (cur.length < 5) {
      this.selectedIds.set([...cur, id]);
    } else {
      this.notify.info('You can compare up to 5 colleges.');
    }
  }

  runComparison(): void {
    if (this.selectedIds().length < 2) {
      this.notify.info('Select at least 2 colleges.');
      return;
    }
    this.comparing.set(true);
    this.collegeService.compareColleges(this.selectedIds()).subscribe({
      next: (res) => {
        this.comparison.set(res);
        this.comparing.set(false);
      },
      error: (err) => {
        this.comparing.set(false);
        this.notify.error(err?.error?.detail || 'Comparison failed.');
      },
    });
  }
}
