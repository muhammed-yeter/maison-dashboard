import {inject} from '@angular/core';
import {CanMatchFn, Router} from '@angular/router';
import {TokenStorage} from '../services/token.storage';

export const noAuthGuard: CanMatchFn = () => {
  const tokenStorage = inject(TokenStorage);
  const router = inject(Router);

  if (tokenStorage.isSignedInAdmin()) {
    return router.createUrlTree(['/dashboard']);
  }
  return true;
};
