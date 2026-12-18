import {Component, inject, OnDestroy, OnInit} from '@angular/core';
import {TopPaneComponent} from '../../../../shared/components/top-pane/top-pane.component';
import {CollectionsTableComponent} from '../../components/collections-table/collections-table.component';
import {CollectionService} from '../../../../core/services/collection.service';
import {BodyStyleService} from '../../../../core/services/bodyStyle.service';

@Component({
  selector: 'app-collections',
  imports: [TopPaneComponent, CollectionsTableComponent],
  templateUrl: './collections.component.html',
  styleUrl: './collections.component.css'
})
export class CollectionsComponent implements OnInit, OnDestroy {
  private collectionService = inject(CollectionService);
  private bodyStyleService = inject(BodyStyleService);

  ngOnInit() {
    this.bodyStyleService.disableScroll();
    this.collectionService.fetchCollections().subscribe();
  }

  ngOnDestroy() {
    this.bodyStyleService.enableScroll();
  }
}
