import {inject, Injectable, signal} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {finalize, map, Observable, Subscription, tap} from 'rxjs';
import {environment} from '../../../environments/environment';
import {ApiResponse} from '../models/api-response.model';
import {quietContext} from '../interceptors/http-context.tokens';
import {PromoInputModel, PromoModel} from '../models/marketing.model';

@Injectable({
  providedIn: 'root',
})
export class PromoCodeService {
  private http = inject(HttpClient);

  #promos = signal<PromoModel[]>([]);
  readonly promos = this.#promos.asReadonly();
  #isLoading = signal(false);
  readonly isLoading = this.#isLoading.asReadonly();
  #loaded = signal(false);
  readonly loaded = this.#loaded.asReadonly();

  fetchCoupons() {
    this.#isLoading.set(true);
    this.http.get<ApiResponse<PromoModel[]>>(environment.get_promo_codes_url).pipe(map(res => res.data), finalize(() => this.#isLoading.set(false))).subscribe({
      next: list => {
        this.#promos.set(list);
        this.#loaded.set(true);
      },
    });
  }

  savePromoCode(input: PromoInputModel, id: number | null): Observable<PromoModel> {
    const request = id === null
      ? this.http.post<ApiResponse<PromoModel>>(environment.create_promo_code_url, input, {context: quietContext()})
      : this.http.post<ApiResponse<PromoModel>>(environment.update_promo_code_url, {promo_code_id: id, ...input}, {context: quietContext()});
    return request.pipe(map(res => res.data), tap(saved => this.#promos.update(list =>
      id === null ? [saved, ...list] : list.map(p => p.id === id ? saved : p))));
  }

  togglePromoCode(promo: PromoModel, is_active: boolean): Observable<PromoModel> {
    return this.http.post<ApiResponse<PromoModel>>(environment.toggle_promo_code_url, {promo_code_id: promo.id, is_active}).pipe(
      map(res => res.data),
      tap(saved => this.#promos.update(list => list.map(p => p.id === promo.id ? saved : p))));
  }

  deletePromoCode(promo: PromoModel): Observable<ApiResponse<null>> {
    return this.http.post<ApiResponse<null>>(environment.delete_promo_code_url, {promo_code_id: promo.id}).pipe(
      tap(() => this.#promos.update(list => list.filter(p => p.id !== promo.id))));
  }
}
