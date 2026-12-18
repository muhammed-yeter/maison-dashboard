import {Component, inject, OnDestroy, OnInit} from '@angular/core';
import {NgClass} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {Subscription} from 'rxjs';
import {TopPaneComponent} from '../../../../shared/components/top-pane/top-pane.component';
import {CustomerTableComponent} from '../../components/customer-table/customer-table.component';
import {CustomerRightPaneComponent} from '../../components/customer-right-pane/customer-right-pane.component';
import {CustomerService} from '../../../../core/services/customer.service';
import {CustomerSearchService} from '../../../../core/services/customerSearch.service';
import {BodyStyleService} from '../../../../core/services/bodyStyle.service';
import {UserRole} from '../../../../core/models/user.model';

@Component({
  selector: 'app-customers',
  imports: [NgClass, FormsModule, TopPaneComponent, CustomerTableComponent, CustomerRightPaneComponent],
  templateUrl: './customers.component.html',
  styleUrl: './customers.component.css'
})
export class CustomersComponent implements OnInit, OnDestroy {
  customerService = inject(CustomerService);
  private customerSearch = inject(CustomerSearchService);
  private bodyStyleService = inject(BodyStyleService);
  private subscription?: Subscription;

  roles: { value: '' | UserRole; label: string }[] = [
    {value: '', label: 'Everyone'},
    {value: 'customer', label: 'Customers'},
    {value: 'admin', label: 'Admins'},
  ];
  statusOptions = [
    {value: '', label: 'Any status'},
    {value: 'active', label: 'Active'},
    {value: 'blocked', label: 'Blocked'},
  ];
  sortOptions = [
    {value: 'newest', label: 'Newest first'},
    {value: 'oldest', label: 'Oldest first'},
    {value: 'name', label: 'Name'},
    {value: 'spent-desc', label: 'Most spent'},
    {value: 'orders-desc', label: 'Most orders'},
  ];

  ngOnInit() {
    this.bodyStyleService.disableScroll();
    this.subscription = this.customerSearch.search$.subscribe(text => {
      this.customerService.search.set(text);
      this.customerService.reload();
    });
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
    this.bodyStyleService.enableScroll();
  }

  changeRole(role: '' | UserRole) {
    this.customerService.role.set(role);
    this.customerService.reload();
  }

  changeStatus(status: '' | 'active' | 'blocked') {
    this.customerService.status.set(status);
    this.customerService.reload();
  }

  changeSort(sort: 'newest' | 'oldest' | 'name' | 'spent-desc' | 'orders-desc') {
    this.customerService.sort.set(sort);
    this.customerService.reload();
  }
}
