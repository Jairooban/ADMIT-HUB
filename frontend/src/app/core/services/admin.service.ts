import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AdminDashboard, AdminStatistics, AdminUserItem } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/admin`;

  getDashboard(): Observable<AdminDashboard> {
    return this.http.get<AdminDashboard>(`${this.baseUrl}/dashboard`);
  }

  getUsers(params?: { role?: string; search?: string }): Observable<AdminUserItem[]> {
    let httpParams = new HttpParams();
    if (params?.role) httpParams = httpParams.set('role', params.role);
    if (params?.search) httpParams = httpParams.set('search', params.search);
    return this.http.get<AdminUserItem[]>(`${this.baseUrl}/users`, { params: httpParams });
  }

  toggleUserStatus(userId: number, isActive: boolean): Observable<{ id: number; is_active: boolean }> {
    return this.http.patch<{ id: number; is_active: boolean }>(
      `${this.baseUrl}/users/${userId}/status`,
      {},
      { params: new HttpParams().set('is_active', isActive) },
    );
  }

  getStatistics(): Observable<AdminStatistics> {
    return this.http.get<AdminStatistics>(`${this.baseUrl}/statistics`);
  }
}
