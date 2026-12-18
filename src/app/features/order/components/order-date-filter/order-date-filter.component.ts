import {Component, inject} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {OrderService} from '../../../../core/services/order.service';

@Component({
  selector: 'app-order-date-filter',
  imports: [FormsModule],
  templateUrl: './order-date-filter.component.html',
  styleUrl: './order-date-filter.component.css'
})
export class OrderDateFilterComponent {
  orderService = inject(OrderService);

  setFrom(value: string) {
    this.orderService.from.set(value || '');
    this.orderService.reload();
  }

  setTo(value: string) {
    this.orderService.to.set(value || '');
    this.orderService.reload();
  }

  clear() {
    this.orderService.from.set('');
    this.orderService.to.set('');
    this.orderService.reload();
  }
}
