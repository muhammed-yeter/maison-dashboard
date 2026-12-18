import {HttpErrorResponse, HttpParams} from '@angular/common/http';

export type QueryParams = Record<string, string | number | boolean | null | undefined>;

export function toParams(params?: QueryParams): HttpParams {
  let httpParams = new HttpParams();
  if (!params) {
    return httpParams;
  }
  for (const [key, value] of Object.entries(params)) {
    if (value !== null && value !== undefined && value !== '') {
      httpParams = httpParams.set(key, String(value));
    }
  }
  return httpParams;
}

export function fieldErrors(err: unknown): Record<string, string> {
  if (err instanceof HttpErrorResponse && err.error && typeof err.error === 'object' && err.error.errors) {
    return err.error.errors as Record<string, string>;
  }
  return {};
}

export function errorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return "Can't reach the Maison API. Check that it is running.";
    }
    if (err.error && typeof err.error === 'object' && err.error.message) {
      return err.error.message as string;
    }
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}
