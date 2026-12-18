import {Component, inject} from '@angular/core';
import {DatePipe, NgClass} from '@angular/common';
import {InfiniteScrollDirective} from 'ngx-infinite-scroll';
import {CustomerService} from '../../../../core/services/customer.service';
import {CustomerModel} from '../../../../core/models/customer.model';
import {CustomerDetailCardComponent} from '../../../../shared/components/customer-detail-card/customer-detail-card.component';
import {NoDataComponent} from '../../../../shared/components/no-data/no-data.component';
import {MoneyPipe} from '../../../../shared/pipes/money.pipe';

@Component({
  selector: 'app-customer-table',
  imports: [NgClass, DatePipe, InfiniteScrollDirective, CustomerDetailCardComponent, NoDataComponent, MoneyPipe],
  templateUrl: './customer-table.component.html',
  styleUrl: './customer-table.component.css'
})
export class CustomerTableComponent {
  customerService = inject(CustomerService);

  onScroll() {
    this.customerService.loadNextPage();
  }

  select(customer: CustomerModel) {
    this.customerService.selectedCustomerId.set(customer.id);
  }

  card(customer: CustomerModel) {
    return {full_name: `${customer.first_name} ${customer.last_name}`.trim() || customer.email, email: customer.email, phone: customer.phone};
  }
}
