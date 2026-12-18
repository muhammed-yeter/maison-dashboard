import {Pipe, PipeTransform} from '@angular/core';
import {OrderStatus} from '../../core/models/order.model';

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const ORDER_STATUS_BUTTONS: Record<OrderStatus, string> = {
  pending: 'btn-neutral',
  processing: 'btn-info',
  shipped: 'btn-warning',
  delivered: 'btn-success',
  cancelled: 'btn-error',
};

export const ORDER_STATUS_BADGES: Record<OrderStatus, string> = {
  pending: 'badge-neutral',
  processing: 'badge-info',
  shipped: 'badge-warning',
  delivered: 'badge-success',
  cancelled: 'badge-error',
};

export const ORDER_STATUS_ICONS: Record<OrderStatus, string> = {
  pending: 'fa-hourglass-half',
  processing: 'fa-box-open',
  shipped: 'fa-truck-fast',
  delivered: 'fa-circle-check',
  cancelled: 'fa-ban',
};

@Pipe({
  name: 'orderStatus',
})
export class OrderStatusPipe implements PipeTransform {
  transform(status: OrderStatus | null | undefined): string {
    return status ? ORDER_STATUS_LABELS[status] ?? status : '';
  }
}
