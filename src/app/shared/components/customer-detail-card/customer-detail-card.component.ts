import {Component, Input} from '@angular/core';
import {CustomerCardModel} from '../../../core/models/customer.model';

@Component({
  selector: 'app-customer-detail-card',
  imports: [],
  templateUrl: './customer-detail-card.component.html',
  styleUrl: './customer-detail-card.component.css'
})
export class CustomerDetailCardComponent {
  @Input({required: true}) customer!: CustomerCardModel;
  @Input() badge: string = '';
}
