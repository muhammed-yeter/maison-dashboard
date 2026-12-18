import {Component, inject, Input} from '@angular/core';
import {CreateProductContentComponent} from '../create-product-content/create-product-content.component';
import {ProductService} from '../../../../core/services/product.service';
import {ProductModel} from '../../../../core/models/product.model';

@Component({
  selector: 'app-product-right-pane',
  imports: [CreateProductContentComponent],
  templateUrl: './product-right-pane.component.html',
  styleUrl: './product-right-pane.component.css'
})
export class ProductRightPaneComponent {
  private productService = inject(ProductService);
  @Input({required: true}) product_id!: number;

  close() {
    this.productService.selectedProductId.set(null);
  }

  onSaved(product: ProductModel) {
    this.productService.upsertRow(product);
  }
}
