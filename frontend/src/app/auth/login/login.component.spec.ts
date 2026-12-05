import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { LoginComponent } from './login.component';
import { routes } from '../../app.routes';

describe('LoginComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideRouter(routes), provideHttpClient()],
    }).compileComponents();
  });

  it('should invalidate empty or malformed email and password', () => {
    const fixture = TestBed.createComponent(LoginComponent);
    const comp = fixture.componentInstance;
    fixture.detectChanges();

    expect(comp.form.invalid).toBe(true);

    comp.form.patchValue({ email: 'not-an-email', password: '' });
    expect(comp.form.controls.email.invalid).toBe(true);
    expect(comp.form.controls.password.invalid).toBe(true);

    comp.form.patchValue({ email: 'student@example.com', password: 'Password123!' });
    expect(comp.form.valid).toBe(true);
  });
});
