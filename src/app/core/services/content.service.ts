import {HttpClient} from '@angular/common/http';
import {inject, Injectable} from '@angular/core';
import {Observable, map} from 'rxjs';
import {quietContext} from '../interceptors/http-context.tokens';
import {BannerPlacement, HomeBannerModel, HomeBannersModel, InfoPageModel, InfoPageKey, SizeTableKey, SizeTableModel} from '../models/content.model';

import {environment} from '../../../environments/environment';
import {ApiResponse} from '../models/api-response.model';
@Injectable({
  providedIn: 'root',
})
export class ContentService {
  private http = inject(HttpClient);

  getPages(): Observable<InfoPageModel[]> {
    return this.http.get<ApiResponse<InfoPageModel[]>>(environment.get_pages_url).pipe(map(res => res.data));
  }

  updatePage(page_key: InfoPageKey, page: Omit<InfoPageModel, 'page_key' | 'name' | 'updated_at'>): Observable<InfoPageModel> {
    return this.http.post<ApiResponse<InfoPageModel>>(environment.update_page_url, {page_key, ...page}, {context: quietContext()}).pipe(map(res => res.data));
  }

  getSizeTables(): Observable<SizeTableModel[]> {
    return this.http.get<ApiResponse<SizeTableModel[]>>(environment.get_size_tables_url).pipe(map(res => res.data));
  }

  updateSizeTable(key: SizeTableKey, table: Pick<SizeTableModel, 'title' | 'caption' | 'headers' | 'rows'>): Observable<SizeTableModel> {
    return this.http.post<ApiResponse<SizeTableModel>>(environment.update_size_table_url, {table_key: key, ...table}, {context: quietContext()}).pipe(map(res => res.data));
  }

  getBanners(): Observable<HomeBannersModel> {
    return this.http.get<ApiResponse<HomeBannersModel>>(environment.get_banners_url).pipe(map(res => res.data));
  }

  updateBanner(placement: BannerPlacement, banner: Omit<HomeBannerModel, 'placement' | 'updated_at'>): Observable<HomeBannerModel> {
    return this.http.post<ApiResponse<HomeBannerModel>>(environment.update_banner_url, {placement, ...banner}, {context: quietContext()}).pipe(map(res => res.data));
  }
}
