import {HttpClient} from '@angular/common/http';
import {inject, Injectable, signal} from '@angular/core';
import {Observable, Subscription, finalize, map, tap} from 'rxjs';
import {ApiResponse, PageModel} from '../models/api-response.model';
import {OrderDetailModel, OrderRowModel, OrderStatus, OrderStatusCounts, OrderStatusFilter} from '../models/order.model';

const PAGE_SIZE = 20;

type OrderPage = PageModel<OrderRowModel> & { status_counts: OrderStatusCounts };

import {environment} from '../../../environments/environment';
import {toParams} from '../../shared/utils/http.util';
@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private http = inject(HttpClient);
  private pageRequest?: Subscription;

  #orders = signal<OrderRowModel[]>([]);
  readonly orders = this.#orders.asReadonly();
  #total = signal(0);
  readonly total = this.#total.asReadonly();
  #skip = signal(0);
  #limit = PAGE_SIZE;
  #hasMore = signal(true);
  readonly hasMore = this.#hasMore.asReadonly();
  #isLoading = signal(false);
  readonly isLoading = this.#isLoading.asReadonly();
  activeStatus = signal<OrderStatusFilter>('all');
  #status_counts = signal<OrderStatusCounts | null>(null);
  readonly status_counts = this.#status_counts.asReadonly();
  search = signal('');
  from = signal('');
  to = signal('');
  sort = signal<'newest' | 'oldest' | 'total-desc' | 'total-asc'>('newest');

  reload() {
    this.pageRequest?.unsubscribe();
    this.#skip.set(0);
    this.#hasMore.set(true);
    this.#orders.set([]);
    this.#total.set(0);
    this.loadNextPage();
  }

  loadNextPage() {
    if (this.isLoading() || !this.hasMore()) {
      return;
    }
    const skip = this.#skip();
    const status = this.activeStatus();
    this.#isLoading.set(true);
    this.pageRequest = this.http.get<ApiResponse<OrderPage>>(environment.get_orders_url, {params: toParams({
      status: status === 'all' ? '' : status,
      q: this.search(),
      from: this.from(),
      to: this.to(),
      sort: this.sort(),
      skip,
      limit: this.#limit,
    })}).pipe(map(res => res.data), finalize(() => this.#isLoading.set(false))).subscribe({
      next: result => {
        this.#orders.update(list => skip === 0 ? result.items : [...list, ...result.items]);
        this.#total.set(result.total);
        this.#skip.set(skip + result.items.length);
        this.#hasMore.set(skip + result.items.length < result.total);
        this.#status_counts.set(result.status_counts);
      },
    });
  }

  getOrder(orderNumber: string): Observable<OrderDetailModel> {
    return this.http.get<ApiResponse<OrderDetailModel>>(environment.get_order_url, {params: toParams({order_number: orderNumber})}).pipe(map(res => res.data));
  }

  changeOrderStatus(orderNumber: string, status: OrderStatus, note = ''): Observable<OrderDetailModel> {
    const body: { order_number: string; status: OrderStatus; note?: string } = {order_number: orderNumber, status};
    if ((note ?? '').trim()) {
      body.note = (note ?? '').trim();
    }
    return this.http.post<ApiResponse<OrderDetailModel>>(environment.change_order_status_url, body).pipe(
      map(res => res.data),
      tap(order => {
        const previous = this.orders().find(row => row.number === orderNumber)?.status;
        const filter = this.activeStatus();
        this.#orders.update(list => list
          .map(row => row.number === orderNumber ? {...row, status: order.status, status_changed_at: order.status_changed_at} : row)
          .filter(row => filter === 'all' || row.status === filter));
        if (filter !== 'all' && order.status !== filter) {
          this.#total.update(total => Math.max(0, total - 1));
          this.#skip.update(skip => Math.max(0, skip - 1));
        }
        const counts = this.status_counts();
        if (counts && previous && previous !== order.status) {
          this.#status_counts.set({...counts, [previous]: Math.max(0, counts[previous] - 1), [order.status]: counts[order.status] + 1});
        }
      })
    );
  }
}
