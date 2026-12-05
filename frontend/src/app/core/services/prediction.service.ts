import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  ModelInfo,
  PredictionHistoryItem,
  PredictionRequest,
  PredictionResult,
} from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class PredictionService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/predictions`;

  predict(payload: PredictionRequest): Observable<PredictionResult> {
    return this.http.post<PredictionResult>(`${this.baseUrl}/predict`, payload);
  }

  getHistory(): Observable<PredictionHistoryItem[]> {
    return this.http.get<PredictionHistoryItem[]>(`${this.baseUrl}/history`);
  }

  getById(id: number): Observable<PredictionResult> {
    return this.http.get<PredictionResult>(`${this.baseUrl}/${id}`);
  }

  getModelInfo(): Observable<ModelInfo> {
    return this.http.get<ModelInfo>(`${this.baseUrl}/model-info`);
  }
}
