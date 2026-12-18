import {HttpClient} from '@angular/common/http';
import {inject, Injectable, signal} from '@angular/core';
import {Observable, Subscription, finalize, map, tap} from 'rxjs';
import {ApiResponse} from '../models/api-response.model';
import {ContactCounts, ContactPageModel, ContactFormModel, ContactStatus, ContactThreadModel} from '../models/contact.model';

const PAGE_SIZE = 20;

import {environment} from '../../../environments/environment';
import {toParams} from '../../shared/utils/http.util';
@Injectable({
  providedIn: 'root',
})
export class ContactService {
  private http = inject(HttpClient);
  private pageRequest?: Subscription;

  #forms = signal<ContactFormModel[]>([]);
  readonly forms = this.#forms.asReadonly();
  #total = signal(0);
  readonly total = this.#total.asReadonly();
  #skip = signal(0);
  #limit = PAGE_SIZE;
  #hasMore = signal(true);
  readonly hasMore = this.#hasMore.asReadonly();
  #isLoading = signal(false);
  readonly isLoading = this.#isLoading.asReadonly();
  search = signal('');
  status = signal<'' | ContactStatus>('open');
  who = signal<'' | 'customers' | 'guests'>('');
  sort = signal<'latest' | 'oldest' | 'newest-first-message'>('latest');
  #counts = signal<ContactCounts>({open: 0, answered: 0, closed: 0});
  readonly counts = this.#counts.asReadonly();
  #tabCounts = signal<ContactCounts>({open: 0, answered: 0, closed: 0});
  readonly tabCounts = this.#tabCounts.asReadonly();
  selectedId = signal<number | null>(null);

  reload() {
    this.pageRequest?.unsubscribe();
    this.#isLoading.set(false);
    this.#skip.set(0);
    this.#hasMore.set(true);
    this.#forms.set([]);
    this.#total.set(0);
    this.loadNextPage();
  }

  loadNextPage() {
    if (this.isLoading() || !this.hasMore()) {
      return;
    }
    const skip = this.#skip();
    this.#isLoading.set(true);
    this.pageRequest = this.http.get<ApiResponse<ContactPageModel>>(environment.get_contact_forms_url, {params: toParams({
      status: this.status(),
      q: this.search(),
      who: this.who(),
      sort: this.sort(),
      skip,
      limit: this.#limit,
    })}).pipe(map(res => res.data), finalize(() => this.#isLoading.set(false))).subscribe({
      next: result => {
        this.#forms.update(list => skip === 0 ? result.items : [...list, ...result.items]);
        this.#total.set(result.total);
        this.#skip.set(skip + result.items.length);
        this.#hasMore.set(skip + result.items.length < result.total);
        this.#tabCounts.set(result.status_counts);
      },
    });
  }

  getCounts() {
    this.http.get<ApiResponse<ContactCounts>>(environment.get_contact_counts_url).pipe(map(res => res.data)).subscribe({
      next: counts => this.#counts.set(counts),
      error: () => undefined,
    });
  }

  getContactForm(id: number): Observable<ContactThreadModel> {
    return this.http.get<ApiResponse<ContactThreadModel>>(environment.get_contact_form_url, {params: toParams({contact_form_id: id})}).pipe(map(res => res.data));
  }

  replyContactForm(id: number, message: string, status: 'answered' | 'closed'): Observable<ApiResponse<ContactThreadModel>> {
    return this.http.post<ApiResponse<ContactThreadModel>>(environment.reply_contact_form_url, {contact_form_id: id, message, status})
      .pipe(tap(res => this.applyThread(res.data)));
  }

  changeStatus(id: number, status: ContactStatus): Observable<ContactThreadModel> {
    return this.http.post<ApiResponse<ContactThreadModel>>(environment.change_contact_status_url, {contact_form_id: id, status})
      .pipe(map(res => res.data), tap(thread => this.applyThread(thread)));
  }

  deleteContactForm(id: number): Observable<ApiResponse<null>> {
    const before = this.forms().find(f => f.id === id)?.status;
    return this.http.post<ApiResponse<null>>(environment.delete_contact_form_url, {contact_form_id: id}).pipe(tap(() => {
      if (before) {
        this.#tabCounts.update(c => ({...c, [before]: Math.max(0, c[before] - 1)}));
      }
      this.#forms.update(list => list.filter(f => f.id !== id));
      this.#total.update(n => Math.max(0, n - 1));
      this.#skip.update(skip => Math.max(0, skip - 1));
      if (this.selectedId() === id) {
        this.selectedId.set(null);
      }
      this.getCounts();
    }));
  }

  private applyThread(thread: ContactThreadModel) {
    const {messages, ...form} = thread;
    const before = this.forms().find(f => f.id === form.id)?.status;
    if (before && before !== form.status) {
      this.#tabCounts.update(c => ({...c, [before]: Math.max(0, c[before] - 1), [form.status]: c[form.status] + 1}));
    }
    const fits = !this.status() || this.status() === form.status;
    this.#forms.update(list => fits
      ? list.map(f => f.id === form.id ? {...f, ...form, reply_count: messages.length - 1, last_from_staff: messages[messages.length - 1]?.from_staff} : f)
      : list.filter(f => f.id !== form.id));
    if (!fits) {
      this.#total.update(n => Math.max(0, n - 1));
      this.#skip.update(skip => Math.max(0, skip - 1));
    }
    this.getCounts();
  }
}
