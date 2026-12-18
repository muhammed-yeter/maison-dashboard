import {Component, inject, OnDestroy, OnInit} from '@angular/core';
import {NgClass} from '@angular/common';
import {Subscription} from 'rxjs';
import {TopPaneComponent} from '../../../../shared/components/top-pane/top-pane.component';
import {ProductTableComponent} from '../../components/product-table/product-table.component';
import {ProductRightPaneComponent} from '../../components/product-right-pane/product-right-pane.component';
import {ProductService} from '../../../../core/services/product.service';
import {ProductSearchService} from '../../../../core/services/productSearch.service';
import {CategoryService} from '../../../../core/services/category.service';
import {CollectionService} from '../../../../core/services/collection.service';
import {BodyStyleService} from '../../../../core/services/bodyStyle.service';

@Component({
  selector: 'app-products',
  imports: [
    NgClass,
    TopPaneComponent,
    ProductTableComponent,
    ProductRightPaneComponent,
  ],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css'
})
export class ProductsComponent implements OnInit, OnDestroy {
  productService = inject(ProductService);
  private productSearch = inject(ProductSearchService);
  private categoryService = inject(CategoryService);
  private collectionService = inject(CollectionService);
  private bodyStyleService = inject(BodyStyleService);
  private subscription?: Subscription;

  ngOnInit() {
    this.bodyStyleService.disableScroll();
    this.categoryService.fetchCategories().subscribe();
    this.collectionService.fetchCollections().subscribe();
    this.subscription = this.productSearch.search$.subscribe(text => {
      this.productService.search.set(text);
      this.productService.reload();
    });
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
    this.bodyStyleService.enableScroll();
  }
}
