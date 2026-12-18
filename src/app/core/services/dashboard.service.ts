import {HttpClient} from '@angular/common/http';
import {inject, Injectable} from '@angular/core';
import {Observable, map} from 'rxjs';
import {DashboardModel} from '../models/dashboard.model';

import {environment} from '../../../environments/environment';
import {ApiResponse} from '../models/api-response.model';
import {toParams} from '../../shared/utils/http.util';
@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private http = inject(HttpClient);

  fetchDashboard(days: number, low_stock = 5): Observable<DashboardModel> {
    return this.http.get<ApiResponse<DashboardModel>>(environment.get_dashboard_url, {params: toParams({days, low_stock})}).pipe(map(res => res.data));
  }
}
