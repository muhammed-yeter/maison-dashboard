import {Component, inject, Input} from '@angular/core';
import {NgClass} from '@angular/common';
import {PageTitleComponent} from '../page-title/page-title.component';
import {SearchBoxComponent} from '../search-box/search-box.component';
import {ProductSearchService} from '../../../core/services/productSearch.service';
import {OrderSearchService} from '../../../core/services/orderSearch.service';
import {CustomerSearchService} from '../../../core/services/customerSearch.service';
import {ContactSearchService} from '../../../core/services/contactSearch.service';
import {ProductFilterModalBtnComponent} from '../../../features/product/components/product-filter-modal-btn/product-filter-modal-btn.component';
import {CreateProductBtnComponent} from '../../../features/product/components/create-product-btn/create-product-btn.component';
import {CreateMainCatBtnComponent} from '../../../features/category/components/create-main-cat-btn/create-main-cat-btn.component';
import {CreateCollectionBtnComponent} from '../../../features/category/components/create-collection-btn/create-collection-btn.component';
import {OrderDateFilterComponent} from '../../../features/order/components/order-date-filter/order-date-filter.component';

export type TopPanePage = 'dashboard' | 'product' | 'main_category' | 'collection' | 'order' | 'customer' | 'contact'
  | 'store_settings' | 'delivery_settings';

@Component({
  selector: 'app-top-pane',
  imports: [
    NgClass,
    PageTitleComponent,
    SearchBoxComponent,
    ProductFilterModalBtnComponent,
    CreateProductBtnComponent,
    CreateMainCatBtnComponent,
    CreateCollectionBtnComponent,
    OrderDateFilterComponent,
  ],
  templateUrl: './top-pane.component.html',
  styleUrl: './top-pane.component.css'
})
export class TopPaneComponent {
  @Input() page: TopPanePage | '' = '';
  @Input() subtitle: string = '';

  productSearch = inject(ProductSearchService);
  orderSearch = inject(OrderSearchService);
  customerSearch = inject(CustomerSearchService);
  contactSearch = inject(ContactSearchService);
}
