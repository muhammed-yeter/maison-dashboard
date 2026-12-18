import {Component, ElementRef, Input, signal, ViewChild} from '@angular/core';
import {OrderItemListContentComponent} from '../order-item-list-content/order-item-list-content.component';
import {OrderRowModel} from '../../../../core/models/order.model';

@Component({
  selector: 'app-order-item-list-btn',
  imports: [OrderItemListContentComponent],
  templateUrl: './order-item-list-btn.component.html',
  styleUrl: './order-item-list-btn.component.css'
})
export class OrderItemListBtnComponent {
  @Input({required: true}) order!: OrderRowModel;
  @ViewChild('itemsModal') itemsModal!: ElementRef<HTMLDialogElement>;
  isOpen = signal(false);

  open() {
    this.isOpen.set(true);
    this.itemsModal.nativeElement.showModal();
  }

  close() {
    this.itemsModal.nativeElement.close();
  }
}
