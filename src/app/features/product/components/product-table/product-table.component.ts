import {Component, inject} from '@angular/core';
import {NgClass} from '@angular/common';
import {InfiniteScrollDirective} from 'ngx-infinite-scroll';
import {ProductService} from '../../../../core/services/product.service';
import {ProductRowModel} from '../../../../core/models/product.model';
import {ProductImageComponent} from '../../../../shared/components/product-image/product-image.component';
import {NoDataComponent} from '../../../../shared/components/no-data/no-data.component';
import {MoneyPipe} from '../../../../shared/pipes/money.pipe';

@Component({
  selector: 'app-product-table',
  imports: [
    NgClass,
    InfiniteScrollDirective,
    ProductImageComponent,
    NoDataComponent,
    MoneyPipe,
  ],
  templateUrl: './product-table.component.html',
  styleUrl: './product-table.component.css'
})
export class ProductTableComponent {
  productService = inject(ProductService);
  togglingId: number | null = null;

  onScroll() {
    this.productService.loadNextPage();
  }

  select(product: ProductRowModel) {
    this.productService.selectedProductId.set(product.id);
  }

  toggleActive(product: ProductRowModel, event: Event) {
    event.stopPropagation();
    this.togglingId = product.id;
    this.productService.hideOrShowProduct(product.id, {is_active: !product.is_active}).subscribe({
      next: () => this.togglingId = null,
      error: () => this.togglingId = null,
    });
  }
}
