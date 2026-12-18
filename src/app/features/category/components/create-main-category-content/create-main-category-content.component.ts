import {Component, EventEmitter, inject, Input, OnInit, Output, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {finalize} from 'rxjs';
import {CategoryService} from '../../../../core/services/category.service';
import {fieldErrors} from '../../../../shared/utils/http.util';
import {CategoryModel} from '../../../../core/models/category.model';
import {PageTitleComponent} from '../../../../shared/components/page-title/page-title.component';
import {AlertDialogComponent} from '../../../../shared/components/alert-dialog/alert-dialog.component';
import {FieldErrorComponent} from '../../../../shared/components/field-error/field-error.component';
import {CategoryButtonComponent} from '../../../../shared/components/category-button/category-button.component';

@Component({
  selector: 'app-create-main-category-content',
  imports: [FormsModule, PageTitleComponent, AlertDialogComponent, FieldErrorComponent, CategoryButtonComponent],
  templateUrl: './create-main-category-content.component.html',
  styleUrl: './create-main-category-content.component.css'
})
export class CreateMainCategoryContentComponent implements OnInit {
  private categoryService = inject(CategoryService);
  private toastr = inject(ToastrService);

  @Input() category: CategoryModel | null = null;
  @Output() closed = new EventEmitter<void>();

  model: CategoryModel = {name: '', blurb: '', sort_order: 0};
  saving = signal(false);
  errors = signal<Record<string, string>>({});

  get isUpdate(): boolean {
    return !!this.category?.id;
  }

  ngOnInit() {
    if (this.category) {
      this.model = {...this.category};
    } else {
      this.model.sort_order = this.categoryService.categories().length + 1;
    }
  }

  save() {
    const errors: Record<string, string> = {};
    if (!this.model.name.trim()) {
      errors['name'] = 'Enter a name.';
    }
    this.errors.set(errors);
    if (Object.keys(errors).length) {
      return;
    }
    this.saving.set(true);
    const request = this.isUpdate
      ? this.categoryService.updateCategory(this.category!.id!, this.model)
      : this.categoryService.createCategory(this.model);
    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.toastr.success(this.isUpdate ? 'Category saved.' : 'Category created.');
        this.categoryService.fetchCategories().subscribe();
        this.closed.emit();
      },
      error: err => this.errors.set(fieldErrors(err)),
    });
  }

  remove() {
    if (!this.category?.id) {
      return;
    }
    this.saving.set(true);
    this.categoryService.deleteCategory(this.category.id).pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.toastr.success('Category deleted.');
        this.categoryService.fetchCategories().subscribe();
        this.closed.emit();
      },
    });
  }
}
