import {HttpClient} from '@angular/common/http';
import {inject, Injectable, signal} from '@angular/core';
import {Observable, Subscription, finalize, map, tap} from 'rxjs';
import {ApiResponse, PageModel} from '../models/api-response.model';
import {CustomerDetailModel, CustomerModel} from '../models/customer.model';
import {UserModel, UserRole} from '../models/user.model';

const PAGE_SIZE = 20;

import {environment} from '../../../environments/environment';
import {toParams} from '../../shared/utils/http.util';
@Injectable({
  providedIn: 'root',
})
export class CustomerService {
  private http = inject(HttpClient);
  private pageRequest?: Subscription;

  #customers = signal<CustomerModel[]>([]);
  readonly customers = this.#customers.asReadonly();
  #total = signal(0);
  readonly total = this.#total.asReadonly();
  #skip = signal(0);
  #limit = PAGE_SIZE;
  #hasMore = signal(true);
  readonly hasMore = this.#hasMore.asReadonly();
  #isLoading = signal(false);
  readonly isLoading = this.#isLoading.asReadonly();
  search = signal('');
  role = signal<'' | UserRole>('');
  status = signal<'' | 'active' | 'blocked'>('');
  sort = signal<'newest' | 'oldest' | 'name' | 'spent-desc' | 'orders-desc'>('newest');
  selectedCustomerId = signal<number | null>(null);

  reload() {
    this.pageRequest?.unsubscribe();
    this.#skip.set(0);
    this.#hasMore.set(true);
    this.#customers.set([]);
    this.#total.set(0);
    this.loadNextPage();
  }

  loadNextPage() {
    if (this.isLoading() || !this.hasMore()) {
      return;
    }
    const skip = this.#skip();
    this.#isLoading.set(true);
    this.pageRequest = this.http.get<ApiResponse<PageModel<CustomerModel>>>(environment.get_customers_url, {params: toParams({
      q: this.search(),
      role: this.role(),
      status: this.status(),
      sort: this.sort(),
      skip,
      limit: this.#limit,
    })}).pipe(map(res => res.data), finalize(() => this.#isLoading.set(false))).subscribe({
      next: result => {
        this.#customers.update(list => skip === 0 ? result.items : [...list, ...result.items]);
        this.#total.set(result.total);
        this.#skip.set(skip + result.items.length);
        this.#hasMore.set(skip + result.items.length < result.total);
      },
    });
  }

  getCustomer(user_id: number): Observable<CustomerDetailModel> {
    return this.http.get<ApiResponse<CustomerDetailModel>>(environment.get_customer_url, {params: toParams({customer_id: user_id})}).pipe(map(res => res.data));
  }

  changeRole(user_id: number, role: UserRole): Observable<UserModel> {
    return this.http.post<ApiResponse<UserModel>>(environment.change_customer_role_url, {customer_id: user_id, role}).pipe(
      map(res => res.data),
      tap(user => this.#customers.update(list => list.map(row => row.id === user_id ? {...row, role: user.role} : row)))
    );
  }

  blockCustomer(user_id: number, blocked: boolean, reason: string): Observable<CustomerDetailModel> {
    return this.http.post<ApiResponse<CustomerDetailModel>>(environment.block_customer_url, {customer_id: user_id, blocked, reason}).pipe(
      map(res => res.data),
      tap(detail => {
        const fits = !this.status() || (this.status() === 'blocked') === detail.block.blocked;
        this.#customers.update(list => fits
          ? list.map(row => row.id === user_id ? {...row, blocked: detail.block.blocked} : row)
          : list.filter(row => row.id !== user_id));
        if (!fits) {
          this.#total.update(n => Math.max(0, n - 1));
          this.#skip.update(skip => Math.max(0, skip - 1));
        }
      })
    );
  }
}
