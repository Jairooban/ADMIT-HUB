import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  AcademicProfile,
  AcademicProfileUpdate,
  StudentDashboard,
} from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class StudentService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/students`;

  getProfile(): Observable<AcademicProfile> {
    return this.http.get<AcademicProfile>(`${this.baseUrl}/profile`);
  }

  updateProfile(payload: AcademicProfileUpdate): Observable<AcademicProfile> {
    return this.http.put<AcademicProfile>(`${this.baseUrl}/profile`, payload);
  }

  getDashboard(): Observable<StudentDashboard> {
    return this.http.get<StudentDashboard>(`${this.baseUrl}/dashboard`);
  }
}
