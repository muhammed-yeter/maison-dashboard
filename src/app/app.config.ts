import {ApplicationConfig, provideZoneChangeDetection} from '@angular/core';
import {provideRouter, withHashLocation} from '@angular/router';
import {routes} from './app.routes';
import {provideHttpClient, withInterceptors} from '@angular/common/http';
import {TokenStorage} from './core/services/token.storage';
import {CustomToastrComponent} from './shared/components/custom-toastr/custom-toastr.component';
import {provideToastr} from 'ngx-toastr';
import {loadingInterceptor} from './core/interceptors/loading.interceptor';
import {errorInterceptor} from './core/interceptors/error.interceptor';
import {authInterceptor} from './core/interceptors/auth.interceptor';
import {provideAnimations} from '@angular/platform-browser/animations';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({eventCoalescing: true}),
    provideRouter(routes, withHashLocation()),
    provideHttpClient(withInterceptors([loadingInterceptor, errorInterceptor, authInterceptor])),
    provideAnimations(),
    provideToastr({
      preventDuplicates: true,
      timeOut: 3500,
      toastComponent: CustomToastrComponent,
      positionClass: 'toast-top-left'
    }),
    TokenStorage,
  ]
};
