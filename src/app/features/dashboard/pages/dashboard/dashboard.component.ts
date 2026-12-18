import {Component, computed, inject, OnInit, signal} from '@angular/core';
import {DatePipe, DecimalPipe, NgClass} from '@angular/common';
import {Router, RouterLink} from '@angular/router';
import {finalize} from 'rxjs';
import {TopPaneComponent} from '../../../../shared/components/top-pane/top-pane.component';
import {KpiCardComponent} from '../../components/kpi-card/kpi-card.component';
import {SalesChartComponent} from '../../components/sales-chart/sales-chart.component';
import {NoDataComponent} from '../../../../shared/components/no-data/no-data.component';
import {ProductImageComponent} from '../../../../shared/components/product-image/product-image.component';
import {ReloadButtonComponent} from '../../../../shared/components/reload-button/reload-button.component';
import {DashboardService} from '../../../../core/services/dashboard.service';
import {DashboardModel} from '../../../../core/models/dashboard.model';
import {ORDER_STATUSES, OrderStatus} from '../../../../core/models/order.model';
import {MoneyPipe} from '../../../../shared/pipes/money.pipe';
import {ORDER_STATUS_BADGES, ORDER_STATUS_ICONS, OrderStatusPipe} from '../../../../shared/pipes/order-status.pipe';
import {ProductService} from '../../../../core/services/product.service';
import {OrderSearchService} from '../../../../core/services/orderSearch.service';
import {OrderService} from '../../../../core/services/order.service';

@Component({
  selector: 'app-dashboard',
  imports: [
    NgClass,
    RouterLink,
    DatePipe,
    DecimalPipe,
    TopPaneComponent,
    KpiCardComponent,
    SalesChartComponent,
    NoDataComponent,
    ProductImageComponent,
    ReloadButtonComponent,
    MoneyPipe,
    OrderStatusPipe,
  ],
  providers: [MoneyPipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private productService = inject(ProductService);
  private orderService = inject(OrderService);
  private orderSearch = inject(OrderSearchService);
  private router = inject(Router);
  private moneyPipe = inject(MoneyPipe);

  periods = [7, 30, 90];
  days = signal(30);
  dashboard = signal<DashboardModel | null>(null);
  loading = signal(false);
  failed = signal(false);

  statuses = ORDER_STATUSES;
  statusBadges = ORDER_STATUS_BADGES;
  statusIcons = ORDER_STATUS_ICONS;

  subtitle = computed(() => {
    const data = this.dashboard();
    return data ? `Last ${data.period.days} days, from ${new Date(data.period.from).toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric'})}` : '';
  });
  totalByStatus = computed(() => {
    const data = this.dashboard();
    return data ? Object.values(data.orders.by_status).reduce((a, b) => a + b, 0) : 0;
  });

  ngOnInit() {
    this.load();
  }

  setDays(days: number) {
    if (days !== this.days()) {
      this.days.set(days);
      this.load();
    }
  }

  load() {
    this.loading.set(true);
    this.failed.set(false);
    this.dashboardService.fetchDashboard(this.days()).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: data => this.dashboard.set(data),
      error: () => this.failed.set(true),
    });
  }

  money(value: number, currency: string): string {
    return this.moneyPipe.transform(value, currency);
  }

  statusShare(status: OrderStatus): number {
    const total = this.totalByStatus();
    const count = this.dashboard()?.orders.by_status[status] ?? 0;
    return total ? Math.round((count / total) * 100) : 0;
  }

  openOrder(orderNumber: string) {
    this.orderService.activeStatus.set('all');
    this.orderSearch.setSearch(orderNumber);
    this.router.navigate(['/orders']);
  }

  openProduct(product_id: number) {
    this.productService.selectedProductId.set(product_id);
    this.router.navigate(['/products/list']);
  }
}
