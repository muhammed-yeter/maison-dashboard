import {Component, ElementRef, signal, ViewChild} from '@angular/core';
import {CreateCollectionContentComponent} from '../create-collection-content/create-collection-content.component';

@Component({
  selector: 'app-create-collection-btn',
  imports: [CreateCollectionContentComponent],
  templateUrl: './create-collection-btn.component.html',
  styleUrl: './create-collection-btn.component.css'
})
export class CreateCollectionBtnComponent {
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
