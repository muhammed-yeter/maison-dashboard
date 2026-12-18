import {Component, EventEmitter, inject, Input, OnInit, Output, signal} from '@angular/core';
import {DatePipe, NgClass} from '@angular/common';
import {finalize} from 'rxjs';
import {OrderService} from '../../../../core/services/order.service';
import {OrderDetailModel} from '../../../../core/models/order.model';
import {PageTitleComponent} from '../../../../shared/components/page-title/page-title.component';
import {OrderItemListItemComponent} from '../order-item-list-item/order-item-list-item.component';
import {MoneyPipe} from '../../../../shared/pipes/money.pipe';
import {ORDER_STATUS_BADGES, OrderStatusPipe} from '../../../../shared/pipes/order-status.pipe';

@Component({
  selector: 'app-order-item-list-content',
  imports: [NgClass, DatePipe, PageTitleComponent, OrderItemListItemComponent, MoneyPipe, OrderStatusPipe],
  templateUrl: './order-item-list-content.component.html',
  styleUrl: './order-item-list-content.component.css'
})
export class OrderItemListContentComponent implements OnInit {
  private orderService = inject(OrderService);
  @Input({required: true}) orderNumber!: string;
  @Output() closed = new EventEmitter<void>();

  detail = signal<OrderDetailModel | null>(null);
  loading = signal(true);
  badges = ORDER_STATUS_BADGES;

  ngOnInit() {
    this.orderService.getOrder(this.orderNumber).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: detail => this.detail.set(detail),
    });
  }
}
