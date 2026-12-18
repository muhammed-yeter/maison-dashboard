import {HttpErrorResponse, HttpInterceptorFn} from '@angular/common/http';
import {inject} from '@angular/core';
import {catchError, throwError} from 'rxjs';
import {ToastrService} from 'ngx-toastr';
import {TokenStorage} from '../services/token.storage';
import {AuthenticationService} from '../services/authentication.service';
import {environment} from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenStorage = inject(TokenStorage);
  const authService = inject(AuthenticationService);
  const toastr = inject(ToastrService);

  const token = tokenStorage.getAccessToken();
  const isApiCall = req.url.startsWith(environment.baseURL);
  const sendToken = !!token && isApiCall && !req.headers.has('Authorization');
  const authReq = sendToken ? req.clone({setHeaders: {Authorization: `Bearer ${token}`}}) : req;

  return next(authReq).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse && sendToken && req.url !== environment.logout_url) {
        if (err.status === 401) {
          toastr.warning('Your session has ended. Please sign in again.');
          authService.clearSession();
        } else if (err.status === 403) {
          toastr.error("This account doesn't have admin access.");
          authService.clearSession();
        }
      }
      return throwError(() => err);
    })
  );
};
