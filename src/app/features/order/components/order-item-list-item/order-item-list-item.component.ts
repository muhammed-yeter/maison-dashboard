import {Component, Input} from '@angular/core';
import {OrderLineModel} from '../../../../core/models/order.model';
import {ProductImageComponent} from '../../../../shared/components/product-image/product-image.component';
import {MoneyPipe} from '../../../../shared/pipes/money.pipe';

@Component({
  selector: 'app-order-item-list-item',
  imports: [ProductImageComponent, MoneyPipe],
  templateUrl: './order-item-list-item.component.html',
  styleUrl: './order-item-list-item.component.css'
})
export class OrderItemListItemComponent {
  @Input({required: true}) line!: OrderLineModel;
  @Input() currency: string = '';
}
