import {Component, inject} from '@angular/core';
import {DatePipe, NgClass} from '@angular/common';
import {InfiniteScrollDirective} from 'ngx-infinite-scroll';
import {OrderService} from '../../../../core/services/order.service';
import {CustomerDetailCardComponent} from '../../../../shared/components/customer-detail-card/customer-detail-card.component';
import {NoDataComponent} from '../../../../shared/components/no-data/no-data.component';
import {StatusDialogComponent} from '../status-dialog/status-dialog.component';
import {OrderItemListBtnComponent} from '../order-item-list-btn/order-item-list-btn.component';
import {MoneyPipe} from '../../../../shared/pipes/money.pipe';

@Component({
  selector: 'app-orders-table',
  imports: [
    NgClass,
    DatePipe,
    InfiniteScrollDirective,
    CustomerDetailCardComponent,
    NoDataComponent,
    StatusDialogComponent,
    OrderItemListBtnComponent,
    MoneyPipe,
  ],
  templateUrl: './orders-table.component.html',
  styleUrl: './orders-table.component.css'
})
export class OrdersTableComponent {
  orderService = inject(OrderService);

  onScroll() {
    this.orderService.loadNextPage();
  }
}
