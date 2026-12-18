import {inject, Injectable, signal} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {finalize, map, Observable, Subscription, tap} from 'rxjs';
import {environment} from '../../../environments/environment';
import {ApiResponse} from '../models/api-response.model';
import {toParams} from '../../shared/utils/http.util';
import {quietContext} from '../interceptors/http-context.tokens';
import {ReviewModel, ReviewPageModel, ReviewStatus} from '../models/marketing.model';

const PAGE_SIZE = 30;

@Injectable({
  providedIn: 'root',
})
export class ReviewService {
  private http = inject(HttpClient);
  private pageRequest?: Subscription;

  #reviews = signal<ReviewModel[]>([]);
  readonly reviews = this.#reviews.asReadonly();
  #total = signal(0);
  readonly total = this.#total.asReadonly();
  #skip = signal(0);
  #limit = PAGE_SIZE;
  #hasMore = signal(true);
  readonly hasMore = this.#hasMore.asReadonly();
  #isLoading = signal(false);
  readonly isLoading = this.#isLoading.asReadonly();
  search = signal('');
  status = signal<'' | ReviewStatus>('pending');
  #tabCounts = signal<Record<ReviewStatus, number>>({pending: 0, approved: 0, hidden: 0});
  readonly tabCounts = this.#tabCounts.asReadonly();
  #pendingCount = signal(0);
  readonly pendingCount = this.#pendingCount.asReadonly();

  reload() {
    this.pageRequest?.unsubscribe();
    this.#isLoading.set(false);
    this.#skip.set(0);
    this.#hasMore.set(true);
    this.#reviews.set([]);
    this.#total.set(0);
    this.loadNextPage();
  }

  loadNextPage() {
    if (this.isLoading() || !this.hasMore()) {
      return;
    }
    const skip = this.#skip();
    this.#isLoading.set(true);
    this.pageRequest = this.http.get<ApiResponse<ReviewPageModel>>(environment.get_reviews_url, {params: toParams({
      status: this.status(), q: this.search(), skip, limit: this.#limit,
    })}).pipe(map(res => res.data), finalize(() => this.#isLoading.set(false))).subscribe({
      next: result => {
        this.#reviews.update(list => skip === 0 ? result.items : [...list, ...result.items]);
        this.#total.set(result.total);
        this.#skip.set(skip + result.items.length);
        this.#hasMore.set(skip + result.items.length < result.total);
        this.#tabCounts.set(result.status_counts);
        if (!this.search()) {
          this.#pendingCount.set(result.status_counts.pending);
        }
      },
    });
  }

  getPendingCount() {
    this.http.get<ApiResponse<ReviewPageModel>>(environment.get_reviews_url, {params: toParams({status: 'pending', limit: 1}), context: quietContext()}).pipe(map(res => res.data)).subscribe({
      next: result => this.#pendingCount.set(result.status_counts.pending),
      error: () => undefined,
    });
  }

  changeStatus(review: ReviewModel, status: ReviewStatus): Observable<ApiResponse<unknown>> {
    return this.http.post<ApiResponse<unknown>>(environment.change_review_status_url, {review_id: review.id, status}).pipe(tap(() => {
      this.#tabCounts.update(c => ({...c, [review.status]: Math.max(0, c[review.status] - 1), [status]: c[status] + 1}));
      this.drop(review.id, status);
      this.getPendingCount();
    }));
  }

  deleteReview(review: ReviewModel): Observable<ApiResponse<null>> {
    return this.http.post<ApiResponse<null>>(environment.delete_review_url, {review_id: review.id}).pipe(tap(() => {
      this.#tabCounts.update(c => ({...c, [review.status]: Math.max(0, c[review.status] - 1)}));
      this.drop(review.id, null);
      this.getPendingCount();
    }));
  }

  private drop(id: number, newStatus: ReviewStatus | null) {
    const fits = newStatus !== null && (!this.status() || this.status() === newStatus);
    this.#reviews.update(list => fits
      ? list.map(r => r.id === id ? {...r, status: newStatus!} : r)
      : list.filter(r => r.id !== id));
    if (!fits) {
      this.#total.update(n => Math.max(0, n - 1));
      this.#skip.update(skip => Math.max(0, skip - 1));
    }
  }
}
