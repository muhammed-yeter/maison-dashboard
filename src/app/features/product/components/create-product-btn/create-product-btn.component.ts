import {Component, ElementRef, inject, signal, ViewChild} from '@angular/core';
import {CreateProductContentComponent} from '../create-product-content/create-product-content.component';
import {ProductService} from '../../../../core/services/product.service';
import {ProductModel} from '../../../../core/models/product.model';

@Component({
  selector: 'app-create-product-btn',
  imports: [CreateProductContentComponent],
  templateUrl: './create-product-btn.component.html',
  styleUrl: './create-product-btn.component.css'
})
export class CreateProductBtnComponent {
  private productService = inject(ProductService);
  @ViewChild('createModal') createModal!: ElementRef<HTMLDialogElement>;
  isOpen = signal(false);

  open() {
    this.isOpen.set(true);
    this.createModal.nativeElement.showModal();
  }

  close() {
    this.createModal.nativeElement.close();
  }

  onSaved(product: ProductModel) {
    this.productService.upsertRow(product);
    this.close();
    if (product.id) {
      this.productService.selectedProductId.set(product.id);
    }
  }
}
