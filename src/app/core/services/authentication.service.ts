import {inject, Injectable, signal} from '@angular/core';
import {Router} from '@angular/router';
import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {catchError, finalize, map, Observable, of, tap} from 'rxjs';
import {TokenStorage} from './token.storage';
import {AuthResultModel, LoginModel, UserModel} from '../models/user.model';
import {ApiResponse} from '../models/api-response.model';
import {quietContext} from '../interceptors/http-context.tokens';
import {LoadingService} from './loading.service';

@Injectable({
  providedIn: 'root'
})
export class AuthenticationService {
  private http = inject(HttpClient);
  private tokenStorage = inject(TokenStorage);
  private router = inject(Router);
  private loadingService = inject(LoadingService);

  #currentUser = signal<UserModel | null>(this.tokenStorage.getUser());
  readonly currentUser = this.#currentUser.asReadonly();

  loginUser(model: LoginModel): Observable<UserModel> {
    return this.http.post<ApiResponse<AuthResultModel>>(environment.login_url, {...model, remember: false}).pipe(
      map(res => res.data),
      tap(result => {
        this.tokenStorage.saveSession(result.token, result.expires_at, result.user);
        this.#currentUser.set(result.user);
      }),
      map(result => result.user)
    );
  }

  autoLogin(): Observable<UserModel | null> {
    if (!this.tokenStorage.getAccessToken()) {
      return of(null);
    }
    return this.http.get<ApiResponse<UserModel>>(environment.me_url, {context: quietContext()}).pipe(
      map(res => res.data),
      tap(user => {
        this.tokenStorage.saveUser(user);
        this.#currentUser.set(user);
      }),
      catchError((err: HttpErrorResponse) => {
        if (err.status === 401 || err.status === 403) {
          this.clearSession();
          return of(null);
        }
        return of(this.tokenStorage.getUser());
      })
    );
  }

  logout(): void {
    if (!this.tokenStorage.getAccessToken()) {
      this.clearSession();
      return;
    }
    this.http.post<ApiResponse<null>>(environment.logout_url, {}, {context: quietContext()}).pipe(
      catchError(() => of(null)),
      finalize(() => this.clearSession())
    ).subscribe();
  }

  clearSession(): void {
    this.tokenStorage.clear();
    this.#currentUser.set(null);
    this.loadingService.reset();
    this.router.navigate(['/auth/login']);
  }

  isAdmin(): Observable<boolean> {
    return of(this.tokenStorage.isSignedInAdmin()).pipe(map(Boolean));
  }
}
