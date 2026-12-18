import {HttpErrorResponse, HttpInterceptorFn, HttpResponse} from '@angular/common/http';
import {inject} from '@angular/core';
import {catchError, map, throwError} from 'rxjs';
import {ToastrService} from 'ngx-toastr';
import {SKIP_ERROR_TOAST} from './http-context.tokens';
import {errorMessage} from '../../shared/utils/http.util';
import {environment} from '../../../environments/environment';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toastr = inject(ToastrService);

  return next(req).pipe(
    map(event => {
      if (event instanceof HttpResponse && isFailed(event.body)) {
        throw new HttpErrorResponse({error: event.body, headers: event.headers, status: 400, statusText: 'Bad Request', url: event.url ?? req.url});
      }
      return event;
    }),
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse && !req.context.get(SKIP_ERROR_TOAST)) {
        const isLogin = req.url === environment.login_url;
        const handledByAuth = !isLogin && (err.status === 401 || err.status === 403);
        if (!handledByAuth) {
          toastr.error(errorMessage(err));
        }
      }
      return throwError(() => err);
    })
  );
};

function isFailed(body: unknown): boolean {
  return typeof body === 'object' && body !== null && (body as {status?: unknown}).status === false;
}
