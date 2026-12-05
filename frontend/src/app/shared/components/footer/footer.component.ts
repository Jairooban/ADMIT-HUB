import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="bg-navy text-white-50 py-4 mt-5 border-top border-secondary border-opacity-25">
      <div class="container">
        <div class="row align-items-center gy-3">
          <div class="col-md-6">
            <div class="d-flex align-items-center gap-2 text-white fw-semibold mb-1">
              <i class="bi bi-mortarboard-fill"></i>
              <span>ADMIT HUB</span>
            </div>
            <p class="small mb-0">
              Statistical predictions are estimates based on historical graduate admission patterns
              and do not guarantee university acceptance.
            </p>
          </div>
          <div class="col-md-6 text-md-end small">
            <a class="text-white-50 text-decoration-none me-3" routerLink="/about">About</a>
            <a class="text-white-50 text-decoration-none me-3" routerLink="/features">Features</a>
            <a class="text-white-50 text-decoration-none" routerLink="/login">Portal Login</a>
          </div>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {}
