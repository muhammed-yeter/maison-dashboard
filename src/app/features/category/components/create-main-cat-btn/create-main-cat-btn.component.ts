import {Component, ElementRef, signal, ViewChild} from '@angular/core';
import {CreateMainCategoryContentComponent} from '../create-main-category-content/create-main-category-content.component';

@Component({
  selector: 'app-create-main-cat-btn',
  imports: [CreateMainCategoryContentComponent],
  templateUrl: './create-main-cat-btn.component.html',
  styleUrl: './create-main-cat-btn.component.css'
})
export class CreateMainCatBtnComponent {
  @ViewChild('createModal') createModal!: ElementRef<HTMLDialogElement>;
  isOpen = signal(false);

  open() {
    this.isOpen.set(true);
    this.createModal.nativeElement.showModal();
  }

  close() {
    this.createModal.nativeElement.close();
  }
}
