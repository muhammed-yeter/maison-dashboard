import {Component, ElementRef, inject, Input, signal, ViewChild} from '@angular/core';
import {DatePipe, LowerCasePipe, NgClass} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {finalize} from 'rxjs';
import {OrderService} from '../../../../core/services/order.service';
import {OrderDetailModel, OrderRowModel, OrderStatus} from '../../../../core/models/order.model';
import {CustomerDetailCardComponent} from '../../../../shared/components/customer-detail-card/customer-detail-card.component';
import {AlertDialogComponent} from '../../../../shared/components/alert-dialog/alert-dialog.component';
import {
  ORDER_STATUS_BUTTONS,
  ORDER_STATUS_ICONS,
  ORDER_STATUS_LABELS,
  OrderStatusPipe
} from '../../../../shared/pipes/order-status.pipe';

@Component({
  selector: 'app-status-dialog',
  imports: [NgClass, DatePipe, LowerCasePipe, FormsModule, CustomerDetailCardComponent, AlertDialogComponent, OrderStatusPipe],
  templateUrl: './status-dialog.component.html',
  styleUrl: './status-dialog.component.css'
})
export class StatusDialogComponent {
  private orderService = inject(OrderService);
  private toastr = inject(ToastrService);

  @Input({required: true}) order!: OrderRowModel;
  @ViewChild('statusModal') statusModal!: ElementRef<HTMLDialogElement>;

  detail = signal<OrderDetailModel | null>(null);
  loading = signal(false);
  saving = signal<OrderStatus | null>(null);
  note = '';

  buttons = ORDER_STATUS_BUTTONS;
  icons = ORDER_STATUS_ICONS;

  open() {
    this.note = '';
    this.detail.set(null);
    this.statusModal.nativeElement.showModal();
    this.loading.set(true);
    this.orderService.getOrder(this.order.number).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: detail => this.detail.set(detail),
    });
  }

  setStatus(status: OrderStatus) {
    this.saving.set(status);
    this.orderService.changeOrderStatus(this.order.number, status, this.note).pipe(finalize(() => this.saving.set(null))).subscribe({
      next: detail => {
        this.detail.set(detail);
        this.toastr.success(`Order ${detail.number} is now ${ORDER_STATUS_LABELS[detail.status].toLowerCase()}.`);
        this.statusModal.nativeElement.close();
      },
    });
  }

  fullName(detail: OrderDetailModel): string {
    return `${detail.ship_to.first_name} ${detail.ship_to.last_name}`.trim();
  }
}
