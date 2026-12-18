import {Routes} from '@angular/router';
import {LoginComponent} from './features/auth/pages/login/login.component';
import {noAuthGuard} from './core/guards/no-auth.guard';
import {authGuard} from './core/guards/auth.guard';
import {MainLayout} from './core/layouts/main-layout/main-layout';

export const routes: Routes = [
    {
      path: 'auth',
      loadComponent: () => import('./core/layouts/auth-layout/auth-layout').then(m => m.AuthLayout),
      canMatch: [noAuthGuard],
      children: [
        {path: '', redirectTo: 'login', pathMatch: 'full'},
        {path: 'login', component: LoginComponent},
      ]
    },

    {
      path: '',
      component: MainLayout,
      canMatch: [authGuard],
      children: [
        {path: '', redirectTo: 'dashboard', pathMatch: 'full'},
        {
          path: 'dashboard',
          loadComponent: () => import('./features/dashboard/pages/dashboard/dashboard.component').then(m => m.DashboardComponent),
        },
        {
          path: 'products',
          canMatch: [authGuard],
          children: [
            {path: '', redirectTo: 'list', pathMatch: 'full'},
            {
              path: 'list',
              loadComponent: () => import('./features/product/pages/products/products.component').then(m => m.ProductsComponent),
            },
          ]
        },
        {
          path: 'category',
          canMatch: [authGuard],
          children: [
            {path: '', redirectTo: 'main', pathMatch: 'full'},
            {
              path: 'main',
              loadComponent: () => import('./features/category/pages/main-category/main-category.component').then(m => m.MainCategoryComponent),
            },
            {
              path: 'collections',
              loadComponent: () => import('./features/category/pages/collections/collections.component').then(m => m.CollectionsComponent),
            }
          ]
        },
        {
          path: 'user',
          canMatch: [authGuard],
          children: [
            {path: '', redirectTo: 'customers', pathMatch: 'full'},
            {
              path: 'customers',
              loadComponent: () => import('./features/user/pages/customers/customers.component').then(m => m.CustomersComponent),
            },
          ]
        },
        {
          path: 'orders',
          loadComponent: () => import('./features/order/pages/orders/orders.component').then(m => m.OrdersComponent),
          canMatch: [authGuard]
        },
        {
          path: 'contact-forms',
          loadComponent: () => import('./features/contact/pages/contact-forms/contact-forms.component').then(m => m.ContactFormsComponent),
          canMatch: [authGuard]
        },
        {
          path: 'reviews',
          loadComponent: () => import('./features/marketing/pages/reviews/reviews.component').then(m => m.ReviewsComponent),
          canMatch: [authGuard]
        },
        {
          path: 'marketing',
          canMatch: [authGuard],
          children: [
            {path: '', redirectTo: 'promo-codes', pathMatch: 'full'},
            {
              path: 'promo-codes',
              loadComponent: () => import('./features/marketing/pages/promo-codes/promo-codes.component').then(m => m.PromoCodesComponent),
            },
            {
              path: 'newsletter',
              loadComponent: () => import('./features/marketing/pages/newsletter/newsletter.component').then(m => m.NewsletterComponent),
            },
          ]
        },
        {
          path: 'content',
          canMatch: [authGuard],
          children: [
            {path: '', redirectTo: 'home', pathMatch: 'full'},
            {
              path: 'home',
              loadComponent: () => import('./features/content/pages/home-banners/home-banners.component').then(m => m.HomeBannersComponent),
            },
            {
              path: 'pages',
              loadComponent: () => import('./features/content/pages/info-pages/info-pages.component').then(m => m.InfoPagesComponent),
            },
            {
              path: 'size-guide',
              loadComponent: () => import('./features/content/pages/size-guide/size-guide.component').then(m => m.SizeGuideComponent),
            },
          ]
        },
        {
          path: 'settings',
          canMatch: [authGuard],
          children: [
            {path: '', redirectTo: 'store', pathMatch: 'full'},
            {
              path: 'store',
              loadComponent: () => import('./features/setting/pages/store-settings/store-settings.component').then(m => m.StoreSettingsComponent),
            },
            {
              path: 'delivery',
              loadComponent: () => import('./features/setting/pages/delivery-settings/delivery-settings.component').then(m => m.DeliverySettingsComponent),
            },
          ]
        },
      ]
    },
    {
      path: '**',
      loadComponent: () => import('./features/handler/pages/page-not-found/page-not-found.component').then(m => m.PageNotFoundComponent),
    },
  ]
;
