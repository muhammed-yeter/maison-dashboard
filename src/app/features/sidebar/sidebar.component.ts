import {Component, inject, OnInit} from '@angular/core';
import {RouterLink, RouterLinkActive} from '@angular/router';
import {NgClass} from '@angular/common';
import {MenuItemModel} from '../../core/models/menu-item.model';
import {SettingsService} from '../../core/services/settings.service';
import {ContactService} from '../../core/services/contact.service';
import {ReviewService} from '../../core/services/review.service';

@Component({
  selector: 'app-sidebar',
  imports: [
    RouterLink,
    RouterLinkActive,
    NgClass
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent implements OnInit {
  settingsService = inject(SettingsService);
  private contactService = inject(ContactService);
  private reviewService = inject(ReviewService);

  menuItems: MenuItemModel[] = [
    {
      label: 'Dashboard',
      route: '/dashboard',
      icon: {
        class: 'fa-chart-line',
        color: 'text-primary'
      },
    },
    {
      label: 'Products',
      icon: {
        class: 'fa-shirt',
        color: 'text-primary'
      },
      sub_items: [
        {
          label: 'Product List',
          route: '/products/list',
        },
      ]
    },
    {
      label: 'Orders',
      icon: {
        class: 'fa-list',
        color: 'text-primary'
      },
      sub_items: [
        {
          label: 'Orders',
          route: '/orders',
        }
      ]
    },
    {
      label: 'Categories',
      icon: {
        class: 'fa-layer-group',
        color: 'text-primary'
      },
      sub_items: [
        {
          label: 'Categories',
          route: '/category/main',
        },
        {
          label: 'Collections',
          route: '/category/collections',
        }
      ]
    },
    {
      label: 'Users',
      icon: {
        class: 'fa-users',
        color: 'text-primary'
      },
      sub_items: [
        {
          label: 'Customers',
          route: '/user/customers',
        }
      ]
    },
    {
      label: 'Contact Forms',
      route: '/contact-forms',
      icon: {
        class: 'fa-envelope',
        color: 'text-primary'
      },
      badge: () => this.contactService.counts().open,
    },
    {
      label: 'Reviews',
      route: '/reviews',
      icon: {
        class: 'fa-star',
        color: 'text-primary'
      },
      badge: () => this.reviewService.pendingCount(),
    },
    {
      label: 'Marketing',
      icon: {
        class: 'fa-bullhorn',
        color: 'text-primary'
      },
      sub_items: [
        {
          label: 'Promo codes',
          route: '/marketing/promo-codes',
        },
        {
          label: 'Newsletter',
          route: '/marketing/newsletter',
        }
      ]
    },
    {
      label: 'Content',
      icon: {
        class: 'fa-pen-to-square',
        color: 'text-primary'
      },
      sub_items: [
        {
          label: 'Home banners',
          route: '/content/home',
        },
        {
          label: 'Info pages',
          route: '/content/pages',
        },
        {
          label: 'Size guide',
          route: '/content/size-guide',
        }
      ]
    },
    {
      label: 'Settings',
      icon: {
        class: 'fa-gear',
        color: 'text-primary'
      },
      sub_items: [
        {
          label: 'Store',
          route: '/settings/store',
        },
        {
          label: 'Delivery',
          route: '/settings/delivery',
        }
      ]
    },
  ];

  ngOnInit() {
    this.contactService.getCounts();
    this.reviewService.getPendingCount();
  }

  closeDrawer() {
    const toggle = document.getElementById('my-drawer') as HTMLInputElement | null;
    if (toggle) {
      toggle.checked = false;
    }
  }
}
