import {BulkDiscountBtnComponent} from '../bulk-discount-btn/bulk-discount-btn.component';
import {Component, inject} from '@angular/core';
import {CategoryService} from '../../../../core/services/category.service';
import {NoDataComponent} from '../../../../shared/components/no-data/no-data.component';
import {UpdateMainCategoryBtnComponent} from '../update-main-category-btn/update-main-category-btn.component';

@Component({
  selector: 'app-main-cat-table',
  imports: [BulkDiscountBtnComponent, NoDataComponent, UpdateMainCategoryBtnComponent],
  templateUrl: './main-cat-table.component.html',
  styleUrl: './main-cat-table.component.css'
})
export class MainCatTableComponent {
  categoryService = inject(CategoryService);
}
