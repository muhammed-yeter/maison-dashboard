import {BulkDiscountBtnComponent} from '../bulk-discount-btn/bulk-discount-btn.component';
import {Component, inject} from '@angular/core';
import {CollectionService} from '../../../../core/services/collection.service';
import {ProductImageComponent} from '../../../../shared/components/product-image/product-image.component';
import {NoDataComponent} from '../../../../shared/components/no-data/no-data.component';
import {UpdateCollectionBtnComponent} from '../update-collection-btn/update-collection-btn.component';

@Component({
  selector: 'app-collections-table',
  imports: [BulkDiscountBtnComponent, ProductImageComponent, NoDataComponent, UpdateCollectionBtnComponent],
  templateUrl: './collections-table.component.html',
  styleUrl: './collections-table.component.css'
})
export class CollectionsTableComponent {
  collectionService = inject(CollectionService);
}
