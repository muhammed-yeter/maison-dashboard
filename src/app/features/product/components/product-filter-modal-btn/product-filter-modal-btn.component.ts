import {Component, computed, ElementRef, inject, ViewChild} from '@angular/core';
import {NgClass} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {ProductService} from '../../../../core/services/product.service';
import {CategoryService} from '../../../../core/services/category.service';
import {ProductFiltersModel} from '../../../../core/models/product.model';
import {CategoryButtonComponent} from '../../../../shared/components/category-button/category-button.component';
import {PageTitleComponent} from '../../../../shared/components/page-title/page-title.component';

@Component({
  selector: 'app-product-filter-modal-btn',
  imports: [NgClass, FormsModule, CategoryButtonComponent, PageTitleComponent],
  templateUrl: './product-filter-modal-btn.component.html',
  styleUrl: './product-filter-modal-btn.component.css'
})
export class ProductFilterModalBtnComponent {
  private productService = inject(ProductService);
  categoryService = inject(CategoryService);
  @ViewChild('filterModal') filterModal!: ElementRef<HTMLDialogElement>;

  draft: ProductFiltersModel = {category: '', active: '', stock: '', sort: ''};
  activeCount = computed(() => Object.values(this.productService.filters()).filter(v => v !== '').length);

  statusOptions: { value: ProductFiltersModel['active']; label: string }[] = [
    {value: '', label: 'All'},
    {value: 'true', label: 'Showing on shop'},
    {value: 'false', label: 'Hidden on shop'},
  ];
  stockOptions: { value: ProductFiltersModel['stock']; label: string }[] = [
    {value: '', label: 'Any stock'},
    {value: 'low', label: 'Low stock'},
    {value: 'out', label: 'Out of stock'},
  ];
  sortOptions: { value: ProductFiltersModel['sort']; label: string }[] = [
    {value: '', label: 'Default'},
    {value: 'newest', label: 'Newest'},
    {value: 'name', label: 'Name'},
    {value: 'price-asc', label: 'Price, low to high'},
    {value: 'price-desc', label: 'Price, high to low'},
    {value: 'stock-asc', label: 'Stock, lowest first'},
  ];

  open() {
    this.draft = {...this.productService.filters()};
    this.filterModal.nativeElement.showModal();
  }

  toggleCategory(id: number | undefined) {
    const key = id === undefined ? '' : String(id);
    this.draft.category = this.draft.category === key ? '' : key;
  }

  clear() {
    this.draft = {category: '', active: '', stock: '', sort: ''};
    this.apply();
  }

  apply() {
    this.productService.filters.set({...this.draft});
    this.productService.reload();
    this.filterModal.nativeElement.close();
  }
}
