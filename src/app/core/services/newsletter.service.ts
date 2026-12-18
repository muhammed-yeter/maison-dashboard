import {inject, Injectable, signal} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {finalize, map, Observable, Subscription, tap} from 'rxjs';
import {environment} from '../../../environments/environment';
import {ApiResponse} from '../models/api-response.model';
import {toParams} from '../../shared/utils/http.util';
import {SubscriberModel, SubscriberPageModel} from '../models/marketing.model';

const PAGE_SIZE = 30;

@Injectable({
  providedIn: 'root',
})
export class NewsletterService {
  private http = inject(HttpClient);
  private pageRequest?: Subscription;

  #subscribers = signal<SubscriberModel[]>([]);
  readonly subscribers = this.#subscribers.asReadonly();
  #total = signal(0);
  readonly total = this.#total.asReadonly();
  #all_total = signal(0);
  readonly all_total = this.#all_total.asReadonly();
  #skip = signal(0);
  #limit = PAGE_SIZE;
  #hasMore = signal(true);
  readonly hasMore = this.#hasMore.asReadonly();
  #isLoading = signal(false);
  readonly isLoading = this.#isLoading.asReadonly();
  search = signal('');

  reload() {
    this.pageRequest?.unsubscribe();
    this.#isLoading.set(false);
    this.#skip.set(0);
    this.#hasMore.set(true);
    this.#subscribers.set([]);
    this.#total.set(0);
    this.loadNextPage();
  }

  loadNextPage() {
    if (this.isLoading() || !this.hasMore()) {
      return;
    }
    const skip = this.#skip();
    this.#isLoading.set(true);
    this.pageRequest = this.http.get<ApiResponse<SubscriberPageModel>>(environment.get_subscribers_url, {params: toParams({q: this.search(), skip, limit: this.#limit})})
      .pipe(map(res => res.data), finalize(() => this.#isLoading.set(false))).subscribe({
        next: result => {
          this.#subscribers.update(list => skip === 0 ? result.items : [...list, ...result.items]);
          this.#total.set(result.total);
          this.#all_total.set(result.all_total);
          this.#skip.set(skip + result.items.length);
          this.#hasMore.set(skip + result.items.length < result.total);
        },
      });
  }

  exportSubscribers(): Observable<Blob> {
    return this.http.get(environment.export_subscribers_url, {params: toParams({q: this.search()}), responseType: 'blob'});
  }

  deleteSubscriber(id: number): Observable<ApiResponse<null>> {
    return this.http.post<ApiResponse<null>>(environment.delete_subscriber_url, {subscription_id: id}).pipe(tap(() => {
      this.#subscribers.update(list => list.filter(s => s.id !== id));
      this.#total.update(n => Math.max(0, n - 1));
      this.#skip.update(skip => Math.max(0, skip - 1));
      this.#all_total.update(n => Math.max(0, n - 1));
    }));
  }
}
