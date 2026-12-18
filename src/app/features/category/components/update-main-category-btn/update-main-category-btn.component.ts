import {Component, ElementRef, Input, signal, ViewChild} from '@angular/core';
import {CreateMainCategoryContentComponent} from '../create-main-category-content/create-main-category-content.component';
import {CategoryModel} from '../../../../core/models/category.model';

@Component({
  selector: 'app-update-main-category-btn',
  imports: [CreateMainCategoryContentComponent],
  templateUrl: './update-main-category-btn.component.html',
  styleUrl: './update-main-category-btn.component.css'
})
export class UpdateMainCategoryBtnComponent {
  @Input({required: true}) category!: CategoryModel;
  @ViewChild('updateModal') updateModal!: ElementRef<HTMLDialogElement>;
  isOpen = signal(false);

  open() {
    this.isOpen.set(true);
    this.updateModal.nativeElement.showModal();
  }

  close() {
    this.updateModal.nativeElement.close();
  }
}
