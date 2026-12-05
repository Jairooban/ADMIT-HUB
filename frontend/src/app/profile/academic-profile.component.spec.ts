import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { AcademicProfileComponent } from './academic-profile.component';
import { routes } from '../app.routes';

describe('AcademicProfileComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AcademicProfileComponent],
      providers: [provideRouter(routes), provideHttpClient()],
    }).compileComponents();
  });

  it('should reject out-of-range GRE, TOEFL, and CGPA values', () => {
    const fixture = TestBed.createComponent(AcademicProfileComponent);
    const comp = fixture.componentInstance;

    comp.form.patchValue({ gre_score: 360, toefl_score: 140, cgpa: 11.5 });
    expect(comp.form.controls.gre_score.invalid).toBe(true);
    expect(comp.form.controls.toefl_score.invalid).toBe(true);
    expect(comp.form.controls.cgpa.invalid).toBe(true);

    comp.form.patchValue({ gre_score: 325, toefl_score: 110, cgpa: 9.0 });
    expect(comp.form.valid).toBe(true);
  });
});
