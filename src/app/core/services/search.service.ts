import {BehaviorSubject, debounceTime, distinctUntilChanged, Observable} from 'rxjs';

export class SearchService {
  private searchSubject = new BehaviorSubject<string>('');
  private loadingSubject = new BehaviorSubject<boolean>(false);

  search$: Observable<string> = this.searchSubject.pipe(debounceTime(300), distinctUntilChanged());
  loading$ = this.loadingSubject.asObservable();

  get value(): string {
    return this.searchSubject.value;
  }

  setSearch(text: string) {
    this.searchSubject.next(text);
  }

  setLoading(loading: boolean) {
    this.loadingSubject.next(loading);
  }
}
