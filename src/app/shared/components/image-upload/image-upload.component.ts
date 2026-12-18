import {Component, EventEmitter, inject, Input, Output, signal} from '@angular/core';
import {finalize, Observable} from 'rxjs';
import {UploadedImageModel} from '../../../core/models/upload.model';
import {ProductService} from '../../../core/services/product.service';
import {CollectionService} from '../../../core/services/collection.service';

@Component({
  selector: 'app-image-upload',
  imports: [],
  templateUrl: './image-upload.component.html',
  styleUrl: './image-upload.component.css'
})
export class ImageUploadComponent {
  private productService = inject(ProductService);
  private collectionService = inject(CollectionService);

  @Input() kind: 'product' | 'collection' = 'product';
  @Input() label: string = 'Upload';
  @Input() size_class: string = 'btn-sm';
  @Output() uploaded = new EventEmitter<UploadedImageModel>();

  uploading = signal(false);

  pick(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file || this.uploading()) {
      return;
    }
    this.uploading.set(true);
    this.upload(file).pipe(finalize(() => this.uploading.set(false))).subscribe({
      next: image => this.uploaded.emit(image),
    });
  }

  private upload(file: File): Observable<UploadedImageModel> {
    return this.kind === 'collection' ? this.collectionService.uploadCollectionImage(file) : this.productService.uploadProductImage(file);
  }
}
