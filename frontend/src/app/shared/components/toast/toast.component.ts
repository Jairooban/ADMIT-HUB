import { Component, inject } from '@angular/core';

import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div
      class="toast-container position-fixed top-0 end-0 p-3"
      style="z-index: 1080; margin-top: 64px"
    >
      @for (toast of notify.toasts(); track toast.id) {
        <div
          class="alert shadow-sm d-flex align-items-center justify-content-between gap-3 mb-2 py-2 px-3 border-0 rounded-3"
          [class.alert-success]="toast.type === 'success'"
          [class.alert-danger]="toast.type === 'error'"
          [class.alert-info]="toast.type === 'info'"
          [class.alert-warning]="toast.type === 'warning'"
          role="alert"
        >
          <div class="d-flex align-items-center gap-2 small fw-medium">
            @if (toast.type === 'success') {
              <i class="bi bi-check-circle-fill"></i>
            } @else if (toast.type === 'error') {
              <i class="bi bi-exclamation-triangle-fill"></i>
            } @else {
              <i class="bi bi-info-circle-fill"></i>
            }
            <span>{{ toast.text }}</span>
          </div>
          <button
            type="button"
            class="btn-close btn-sm"
            aria-label="Close"
            (click)="notify.dismiss(toast.id)"
          ></button>
        </div>
      }
    </div>
  `,
})
export class ToastContainerComponent {
  readonly notify = inject(NotificationService);
}
