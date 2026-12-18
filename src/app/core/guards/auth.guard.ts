import {inject} from '@angular/core';
import {CanMatchFn, Router} from '@angular/router';
import {TokenStorage} from '../services/token.storage';

export const authGuard: CanMatchFn = () => {
  const tokenStorage = inject(TokenStorage);
  const router = inject(Router);

  if (tokenStorage.isSignedInAdmin()) {
    return true;
  }
  tokenStorage.clear();
  return router.createUrlTree(['/auth/login']);
};
