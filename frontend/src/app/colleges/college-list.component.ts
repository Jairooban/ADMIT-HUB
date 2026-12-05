import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { College } from '../core/models/api.models';
import { CollegeService } from '../core/services/college.service';
import { NotificationService } from '../core/services/notification.service';

@Component({
  selector: 'app-college-list',
  standalone: true,
  imports: [FormsModule, RouterLink, CurrencyPipe],
  template: `
    <div class="container py-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h2 class="section-header-title mb-1">Explore Colleges</h2>
          <p class="small text-muted mb-0">
            Browse universities, inspect admission requirements, save favorites, and select up to 5 to compare.
          </p>
        </div>
        @if (selectedIds().length >= 2) {
          <button type="button" class="btn btn-royal btn-sm" (click)="compareSelected()">
            <i class="bi bi-columns-gap me-1"></i>Compare ({{ selectedIds().length }})
          </button>
        }
      </div>

      <!-- Search & Country Filter -->
      <div class="admit-card p-3 mb-4">
        <div class="row g-2 align-items-center">
          <div class="col-md-6">
            <input
              type="text"
              class="form-control"
              placeholder="Search by college name, city, or country..."
              [(ngModel)]="searchTerm"
              (keyup.enter)="loadColleges()"
            />
          </div>
          <div class="col-md-3">
            <select class="form-select" [(ngModel)]="countryFilter" (change)="loadColleges()">
              <option value="">All Countries</option>
              <option value="United States">United States</option>
              <option value="Canada">Canada</option>
              <option value="United Kingdom">United Kingdom</option>
              <option value="Germany">Germany</option>
              <option value="Australia">Australia</option>
              <option value="Ireland">Ireland</option>
              <option value="Switzerland">Switzerland</option>
            </select>
          </div>
          <div class="col-md-3 d-grid">
            <button type="button" class="btn btn-royal" (click)="loadColleges()">
              <i class="bi bi-search me-1"></i>Search
            </button>
          </div>
        </div>
      </div>

      @if (loading()) {
        <div class="text-center py-5"><div class="spinner-border text-royal"></div></div>
      } @else if (colleges().length === 0) {
        <div class="admit-card p-5 text-center text-muted">
          No colleges matched your search criteria.
        </div>
      } @else {
        <div class="row g-3">
          @for (c of colleges(); track c.id) {
            <div class="col-md-6 col-lg-4">
              <div class="admit-card admit-card-hover p-4 h-100 d-flex flex-column">
                <div class="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <h5 class="fw-bold text-navy mb-0">{{ c.name }}</h5>
                    <div class="small text-muted">{{ c.location }}, {{ c.country }}</div>
                  </div>
                  <span
                    class="badge small"
                    [class.badge-soft-success]="c.is_verified"
                    [class.bg-light]="!c.is_verified"
                    [class.text-muted]="!c.is_verified"
                  >
                    {{ c.is_verified ? 'Verified' : 'Sample' }}
                  </span>
                </div>

                <p class="small text-muted mb-3">{{ c.description }}</p>

                <div class="bg-light rounded-3 p-2 small mb-3">
                  <div class="d-flex justify-content-between">
                    <span class="text-muted">Min GRE / TOEFL:</span>
                    <span class="fw-semibold text-navy">{{ c.min_gre }} / {{ c.min_toefl }}</span>
                  </div>
                  <div class="d-flex justify-content-between">
                    <span class="text-muted">Min CGPA:</span>
                    <span class="fw-semibold text-navy">{{ c.min_cgpa }}</span>
                  </div>
                  <div class="d-flex justify-content-between">
                    <span class="text-muted">Tuition (est.):</span>
                    <span class="fw-semibold text-navy">
                      {{ c.tuition_fee_usd ? (c.tuition_fee_usd | currency: 'USD' : 'symbol' : '1.0-0') : 'N/A' }}
                    </span>
                  </div>
                </div>

                <div class="mt-auto d-flex flex-wrap gap-2">
                  <a [routerLink]="['/colleges', c.id]" class="btn btn-outline-royal btn-sm flex-grow-1">
                    View Details
                  </a>
                  <button
                    type="button"
                    class="btn btn-sm"
                    [class.btn-royal]="!c.is_saved"
                    [class.btn-outline-secondary]="c.is_saved"
                    (click)="toggleSave(c)"
                  >
                    {{ c.is_saved ? 'Saved' : 'Save' }}
                  </button>
                  <button
                    type="button"
                    class="btn btn-sm"
                    [class.btn-dark]="isSelected(c.id)"
                    [class.btn-outline-secondary]="!isSelected(c.id)"
                    (click)="toggleCompare(c.id)"
                  >
                    {{ isSelected(c.id) ? 'Selected' : 'Compare' }}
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
export class CollegeListComponent implements OnInit {
  private readonly collegeService = inject(CollegeService);
  private readonly notify = inject(NotificationService);
  private readonly router = inject(Router);

  readonly loading = signal(true);
  readonly colleges = signal<College[]>([]);
  readonly selectedIds = signal<number[]>([]);

  searchTerm = '';
  countryFilter = '';

  ngOnInit(): void {
    this.loadColleges();
  }

  loadColleges(): void {
    this.loading.set(true);
    this.collegeService
      .listColleges({
        search: this.searchTerm || undefined,
        country: this.countryFilter || undefined,
        page_size: 50,
      })
      .subscribe({
        next: (res) => {
          this.colleges.set(res.items);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.notify.error('Failed to load college directory.');
        },
      });
  }

  toggleSave(c: College): void {
    if (c.is_saved) {
      this.collegeService.removeSavedCollege(c.id).subscribe({
        next: () => {
          c.is_saved = false;
          this.notify.info(`Removed ${c.name}.`);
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

  isSelected(id: number): boolean {
    return this.selectedIds().includes(id);
  }

  toggleCompare(id: number): void {
    const cur = this.selectedIds();
    if (cur.includes(id)) {
      this.selectedIds.set(cur.filter((x) => x !== id));
    } else if (cur.length < 5) {
      this.selectedIds.set([...cur, id]);
    } else {
      this.notify.info('Select at most 5 colleges to compare.');
    }
  }

  compareSelected(): void {
    this.router.navigate(['/compare'], {
      queryParams: { ids: this.selectedIds().join(',') },
    });
  }
}
