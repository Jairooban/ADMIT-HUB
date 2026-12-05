import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  College,
  CollegeListResponse,
  CompareCollegesResponse,
  Course,
  RecommendationsResponse,
  SavedCollege,
} from '../models/api.models';

export interface CollegePayload {
  name: string;
  location: string;
  country: string;
  website: string;
  description?: string | null;
  tuition_fee_usd?: number | null;
  tuition_notes?: string | null;
  min_gre: number;
  min_toefl: number;
  min_cgpa: number;
  min_university_rating: number;
  acceptance_rate?: number | null;
  data_source_label: string;
  is_verified: boolean;
  courses?: Course[];
}

@Injectable({ providedIn: 'root' })
export class CollegeService {
  private readonly http = inject(HttpClient);
  private readonly collegesUrl = `${environment.apiUrl}/colleges`;
  private readonly savedUrl = `${environment.apiUrl}/saved-colleges`;

  listColleges(params?: {
    search?: string;
    country?: string;
    page?: number;
    page_size?: number;
  }): Observable<CollegeListResponse> {
    let httpParams = new HttpParams();
    if (params?.search) httpParams = httpParams.set('search', params.search);
    if (params?.country) httpParams = httpParams.set('country', params.country);
    if (params?.page) httpParams = httpParams.set('page', params.page);
    if (params?.page_size) httpParams = httpParams.set('page_size', params.page_size);
    return this.http.get<CollegeListResponse>(this.collegesUrl, { params: httpParams });
  }

  getCollege(id: number): Observable<College> {
    return this.http.get<College>(`${this.collegesUrl}/${id}`);
  }

  getRecommendations(overrides?: {
    gre_score?: number;
    toefl_score?: number;
    cgpa?: number;
    university_rating?: number;
    predicted_probability?: number;
  }): Observable<RecommendationsResponse> {
    let params = new HttpParams();
    if (overrides?.gre_score != null) params = params.set('gre_score', overrides.gre_score);
    if (overrides?.toefl_score != null) params = params.set('toefl_score', overrides.toefl_score);
    if (overrides?.cgpa != null) params = params.set('cgpa', overrides.cgpa);
    if (overrides?.university_rating != null) {
      params = params.set('university_rating', overrides.university_rating);
    }
    if (overrides?.predicted_probability != null) {
      params = params.set('predicted_probability', overrides.predicted_probability);
    }
    return this.http.get<RecommendationsResponse>(`${this.collegesUrl}/recommendations`, {
      params,
    });
  }

  compareColleges(collegeIds: number[]): Observable<CompareCollegesResponse> {
    return this.http.post<CompareCollegesResponse>(`${this.collegesUrl}/compare`, {
      college_ids: collegeIds,
    });
  }

  createCollege(payload: CollegePayload): Observable<College> {
    return this.http.post<College>(this.collegesUrl, payload);
  }

  updateCollege(id: number, payload: Partial<CollegePayload>): Observable<College> {
    return this.http.put<College>(`${this.collegesUrl}/${id}`, payload);
  }

  deleteCollege(id: number): Observable<void> {
    return this.http.delete<void>(`${this.collegesUrl}/${id}`);
  }

  getSavedColleges(): Observable<SavedCollege[]> {
    return this.http.get<SavedCollege[]>(this.savedUrl);
  }

  saveCollege(collegeId: number, notes?: string): Observable<SavedCollege> {
    return this.http.post<SavedCollege>(this.savedUrl, {
      college_id: collegeId,
      notes: notes || null,
    });
  }

  removeSavedCollege(collegeId: number): Observable<void> {
    return this.http.delete<void>(`${this.savedUrl}/${collegeId}`);
  }
}
