import {HttpContext, HttpContextToken} from '@angular/common/http';

export const SKIP_ERROR_TOAST = new HttpContextToken<boolean>(() => false);

export const SKIP_LOADING = new HttpContextToken<boolean>(() => false);

export function quietContext(): HttpContext {
  return new HttpContext().set(SKIP_ERROR_TOAST, true);
}
