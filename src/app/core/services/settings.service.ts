import {HttpClient} from '@angular/common/http';
import {inject, Injectable, signal} from '@angular/core';
import {Observable, map, tap} from 'rxjs';
import {TokenStorage} from './token.storage';
import {StoreSettingsModel} from '../models/settings.model';
import {quietContext} from '../interceptors/http-context.tokens';

import {environment} from '../../../environments/environment';
import {ApiResponse} from '../models/api-response.model';
@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  private http = inject(HttpClient);
  private tokenStorage = inject(TokenStorage);

  #settings = signal<StoreSettingsModel | null>(null);
  readonly settings = this.#settings.asReadonly();
  #currency = signal<string>(this.tokenStorage.getCurrency());
  readonly currency = this.#currency.asReadonly();
  #store_name = signal<string>(this.tokenStorage.getStoreName());
  readonly store_name = this.#store_name.asReadonly();

  fetchSettings(): Observable<StoreSettingsModel> {
    return this.http.get<ApiResponse<StoreSettingsModel>>(environment.get_settings_url, {context: quietContext()}).pipe(
      map(res => res.data),
      tap(settings => this.apply(settings))
    );
  }

  updateSettings(settings: StoreSettingsModel): Observable<StoreSettingsModel> {
    const body = {
      store_name: settings.store_name,
      currency: settings.currency,
      free_shipping_from: settings.free_shipping_from,
      shipping: {standard: settings.shipping.standard, express: settings.shipping.express},
      returns_days: settings.returns_days,
      low_stock_at: settings.low_stock_at,
    };
    return this.http.post<ApiResponse<StoreSettingsModel>>(environment.update_settings_url, body).pipe(
      map(res => res.data),
      tap(saved => this.apply(saved))
    );
  }

  private apply(settings: StoreSettingsModel) {
    this.#settings.set(settings);
    this.#currency.set(settings.currency);
    this.#store_name.set(settings.store_name);
    this.tokenStorage.saveStore(settings.store_name, settings.currency);
  }
}
