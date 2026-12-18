import {Component, ElementRef, Input, signal, ViewChild} from '@angular/core';
import {CreateCollectionContentComponent} from '../create-collection-content/create-collection-content.component';
import {CollectionModel} from '../../../../core/models/collection.model';

@Component({
  selector: 'app-update-collection-btn',
  imports: [CreateCollectionContentComponent],
  templateUrl: './update-collection-btn.component.html',
  styleUrl: './update-collection-btn.component.css'
})
export class UpdateCollectionBtnComponent {
  @Input({required: true}) collection!: CollectionModel;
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
