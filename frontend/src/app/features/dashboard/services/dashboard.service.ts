import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { CompanyDistribution, DashboardAlerts, DashboardStats, RecentActivity } from '../models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/dashboard`;

  private getHttpParams(companyId?: string, startDate?: string, endDate?: string): HttpParams {
    let params = new HttpParams();
    if (companyId) {
      params = params.set('companyId', companyId);
    }
    if (startDate) {
      params = params.set('startDate', startDate);
    }
    if (endDate) {
      params = params.set('endDate', endDate);
    }
    return params;
  }

  getStats(companyId?: string, startDate?: string, endDate?: string) {
    const params = this.getHttpParams(companyId, startDate, endDate);
    return this.http.get<DashboardStats>(`${this.apiUrl}/stats`, { params });
  }

  getMachinesByCompany(companyId?: string, startDate?: string, endDate?: string) {
    const params = this.getHttpParams(companyId, startDate, endDate);
    return this.http.get<CompanyDistribution[]>(`${this.apiUrl}/machines-by-company`, { params });
  }

  getUsersByCompany(companyId?: string, startDate?: string, endDate?: string) {
    const params = this.getHttpParams(companyId, startDate, endDate);
    return this.http.get<CompanyDistribution[]>(`${this.apiUrl}/users-by-company`, { params });
  }

  getRecentActivities(companyId?: string, startDate?: string, endDate?: string) {
    const params = this.getHttpParams(companyId, startDate, endDate);
    return this.http.get<RecentActivity[]>(`${this.apiUrl}/recent-activities`, { params });
  }

  getAlerts(companyId?: string) {
    let params = new HttpParams();
    if (companyId) {
      params = params.set('companyId', companyId);
    }
    return this.http.get<DashboardAlerts>(`${this.apiUrl}/alerts`, { params });
  }
}
