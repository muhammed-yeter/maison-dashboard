import {Component, inject, OnDestroy, OnInit} from '@angular/core';
import {TopPaneComponent} from '../../../../shared/components/top-pane/top-pane.component';
import {MainCatTableComponent} from '../../components/main-cat-table/main-cat-table.component';
import {CategoryService} from '../../../../core/services/category.service';
import {BodyStyleService} from '../../../../core/services/bodyStyle.service';

@Component({
  selector: 'app-main-category',
  imports: [TopPaneComponent, MainCatTableComponent],
  templateUrl: './main-category.component.html',
  styleUrl: './main-category.component.css'
})
export class MainCategoryComponent implements OnInit, OnDestroy {
  private categoryService = inject(CategoryService);
  private bodyStyleService = inject(BodyStyleService);

  ngOnInit() {
    this.bodyStyleService.disableScroll();
    this.categoryService.fetchCategories().subscribe();
  }

  ngOnDestroy() {
    this.bodyStyleService.enableScroll();
  }
}
