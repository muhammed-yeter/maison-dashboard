import {Component, computed, inject, Input, OnChanges, signal} from '@angular/core';
import {DatePipe, NgClass} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {Router} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {finalize} from 'rxjs';
import {CustomerService} from '../../../../core/services/customer.service';
import {TokenStorage} from '../../../../core/services/token.storage';
import {OrderService} from '../../../../core/services/order.service';
import {OrderSearchService} from '../../../../core/services/orderSearch.service';
import {CustomerDetailModel} from '../../../../core/models/customer.model';
import {UserRole} from '../../../../core/models/user.model';
import {ButtonTabComponent} from '../../../../shared/components/button-tab/button-tab.component';
import {AlertDialogComponent} from '../../../../shared/components/alert-dialog/alert-dialog.component';
import {NoDataComponent} from '../../../../shared/components/no-data/no-data.component';
import {MoneyPipe} from '../../../../shared/pipes/money.pipe';
import {ORDER_STATUS_BADGES, OrderStatusPipe} from '../../../../shared/pipes/order-status.pipe';

type CustomerTab = 'orders' | 'addresses' | 'access';

@Component({
  selector: 'app-customer-right-pane',
  imports: [NgClass, DatePipe, FormsModule, ButtonTabComponent, AlertDialogComponent, NoDataComponent, MoneyPipe, OrderStatusPipe],
  templateUrl: './customer-right-pane.component.html',
  styleUrl: './customer-right-pane.component.css'
})
export class CustomerRightPaneComponent implements OnChanges {
  private customerService = inject(CustomerService);
  private tokenStorage = inject(TokenStorage);
  private orderService = inject(OrderService);
  private orderSearch = inject(OrderSearchService);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  @Input({required: true}) customerId!: number;

  detail = signal<CustomerDetailModel | null>(null);
  loading = signal(false);
  changingRole = signal(false);
  changingBlock = signal(false);
  blockReason = '';
  selectedTab = signal<CustomerTab>('orders');
  badges = ORDER_STATUS_BADGES;

  tabMenus: { type: CustomerTab; name: string }[] = [
    {type: 'orders', name: 'Orders'},
    {type: 'addresses', name: 'Addresses'},
    {type: 'access', name: 'Access'},
  ];

  isSelf = computed(() => this.detail()?.user.id === this.tokenStorage.getUserId());
  fullName = computed(() => {
    const user = this.detail()?.user;
    return user ? (`${user.first_name} ${user.last_name}`.trim() || user.email) : '';
  });

  ngOnChanges() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.detail.set(null);
    this.customerService.getCustomer(this.customerId).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: detail => this.detail.set(detail),
    });
  }

  close() {
    this.customerService.selectedCustomerId.set(null);
  }

  setRole(role: UserRole) {
    this.changingRole.set(true);
    this.customerService.changeRole(this.customerId, role).pipe(finalize(() => this.changingRole.set(false))).subscribe({
      next: user => {
        this.detail.update(d => d ? {...d, user} : d);
        this.toastr.success(role === 'admin' ? `${this.fullName()} can now use the admin.` : `${this.fullName()} no longer has admin access.`);
      },
    });
  }

  setBlocked(blocked: boolean) {
    this.changingBlock.set(true);
    this.customerService.blockCustomer(this.customerId, blocked, blocked ? this.blockReason.trim() : '')
      .pipe(finalize(() => this.changingBlock.set(false))).subscribe({
        next: detail => {
          this.detail.set(detail);
          this.blockReason = '';
          this.toastr.success(blocked ? `${this.fullName()} is blocked and signed out.` : `${this.fullName()} can sign in and order again.`);
        },
      });
  }

  openOrder(orderNumber: string) {
    this.orderService.activeStatus.set('all');
    this.orderSearch.setSearch(orderNumber);
    this.router.navigate(['/orders']);
  }
}
