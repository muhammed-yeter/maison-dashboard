import {Component, inject, OnDestroy, OnInit} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {Subscription} from 'rxjs';
import {TopPaneComponent} from '../../../../shared/components/top-pane/top-pane.component';
import {OrdersTableComponent} from '../../components/orders-table/orders-table.component';
import {OrderService} from '../../../../core/services/order.service';
import {OrderSearchService} from '../../../../core/services/orderSearch.service';
import {BodyStyleService} from '../../../../core/services/bodyStyle.service';
import {ORDER_STATUSES, OrderStatusFilter} from '../../../../core/models/order.model';
import {OrderStatusPipe} from '../../../../shared/pipes/order-status.pipe';

@Component({
  selector: 'app-orders',
  imports: [
    FormsModule,
    OrdersTableComponent,
    TopPaneComponent,
    OrderStatusPipe,
  ],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.css'
})
export class OrdersComponent implements OnInit, OnDestroy {
  orderService = inject(OrderService);
  private orderSearch = inject(OrderSearchService);
  private bodyStyleService = inject(BodyStyleService);
  private subscription?: Subscription;

  statuses = ORDER_STATUSES;
  sortOptions = [
    {value: 'newest', label: 'Newest first'},
    {value: 'oldest', label: 'Oldest first'},
    {value: 'total-desc', label: 'Highest total'},
    {value: 'total-asc', label: 'Lowest total'},
  ];

  ngOnInit() {
    this.bodyStyleService.disableScroll();
    this.subscription = this.orderSearch.search$.subscribe(text => {
      this.orderService.search.set(text);
      this.orderService.reload();
    });
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
    this.bodyStyleService.enableScroll();
  }

  changeStatus(status: OrderStatusFilter) {
    this.orderService.activeStatus.set(status);
    this.orderService.reload();
  }

  changeSort(sort: 'newest' | 'oldest' | 'total-desc' | 'total-asc') {
    this.orderService.sort.set(sort);
    this.orderService.reload();
  }

  allCount(): number | null {
    const counts = this.orderService.status_counts();
    return counts ? Object.values(counts).reduce((a, b) => a + b, 0) : null;
  }
}
