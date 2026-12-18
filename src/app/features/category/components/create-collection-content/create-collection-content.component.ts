import {Component, computed, EventEmitter, inject, Input, OnInit, Output, signal} from '@angular/core';
import {DatePipe, NgClass} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {finalize} from 'rxjs';
import {CollectionService} from '../../../../core/services/collection.service';
import {ProductService} from '../../../../core/services/product.service';
import {fieldErrors} from '../../../../shared/utils/http.util';
import {CollectionModel} from '../../../../core/models/collection.model';
import {ProductRowModel} from '../../../../core/models/product.model';
import {PageTitleComponent} from '../../../../shared/components/page-title/page-title.component';
import {ButtonTabComponent} from '../../../../shared/components/button-tab/button-tab.component';
import {AlertDialogComponent} from '../../../../shared/components/alert-dialog/alert-dialog.component';
import {FieldErrorComponent} from '../../../../shared/components/field-error/field-error.component';
import {ProductImageComponent} from '../../../../shared/components/product-image/product-image.component';
import {NoDataComponent} from '../../../../shared/components/no-data/no-data.component';
import {ImageUploadComponent} from '../../../../shared/components/image-upload/image-upload.component';
import {UploadedImageModel} from '../../../../core/models/upload.model';

type CollectionTab = 'details' | 'story' | 'products';

@Component({
  selector: 'app-create-collection-content',
  imports: [NgClass, DatePipe, FormsModule, ImageUploadComponent, PageTitleComponent, ButtonTabComponent, AlertDialogComponent, FieldErrorComponent,
    ProductImageComponent, NoDataComponent],
  templateUrl: './create-collection-content.component.html',
  styleUrl: './create-collection-content.component.css'
})
export class CreateCollectionContentComponent implements OnInit {
  private collectionService = inject(CollectionService);
  private productService = inject(ProductService);
  private toastr = inject(ToastrService);

  @Input() collection: CollectionModel | null = null;
  @Output() closed = new EventEmitter<void>();

  tabs: { key: CollectionTab; title: string }[] = [
    {key: 'details', title: 'Details'},
    {key: 'story', title: 'Story'},
    {key: 'products', title: 'Products'},
  ];
  activeTab = signal<CollectionTab>('details');

  model: CollectionModel = {
    name: '', kicker: '', intro: '', story: [''],
    hero: {src: '', alt: '', width: 1600, height: 1000, fit_to_box: false}, product_ids: [], sort_order: 0, is_published: true, notify: true,
  };
  saving = signal(false);
  errors = signal<Record<string, string>>({});

  allProducts = signal<ProductRowModel[]>([]);
  productsLoading = signal(false);
  productQuery = signal('');
  selectedIds = signal<number[]>([]);

  selectedProducts = computed(() => {
    const byId = new Map(this.allProducts().map(p => [p.id, p]));
    return this.selectedIds().map(id => byId.get(id) ?? null);
  });
  matches = computed(() => {
    const q = this.productQuery().trim().toLowerCase();
    const chosen = new Set(this.selectedIds());
    return this.allProducts()
      .filter(p => !chosen.has(p.id))
      .filter(p => !q || p.name.toLowerCase().includes(q) || String(p.id) === q || p.category.name.toLowerCase().includes(q))
      .slice(0, 30);
  });

  useUploaded(image: UploadedImageModel) {
    this.model.hero.src = image.url;
    this.model.hero.width = image.width || this.model.hero.width;
    this.model.hero.height = image.height || this.model.hero.height;
  }

  get isUpdate(): boolean {
    return !!this.collection?.id;
  }

  ngOnInit() {
    if (this.collection) {
      this.model = structuredClone(this.collection);
      if (!this.model.story.length) {
        this.model.story = [''];
      }
    } else {
      this.model.sort_order = this.collectionService.collections().length + 1;
    }
    this.selectedIds.set([...this.model.product_ids]);
    this.productsLoading.set(true);
    this.productService.refreshProducts().pipe(finalize(() => this.productsLoading.set(false))).subscribe({
      next: rows => this.allProducts.set(rows),
    });
  }

  addParagraph() {
    this.model.story.push('');
  }

  removeParagraph(index: number) {
    this.model.story.splice(index, 1);
  }

  addProduct(id: number) {
    this.selectedIds.update(ids => [...ids, id]);
  }

  removeProduct(index: number) {
    this.selectedIds.update(ids => ids.filter((_, i) => i !== index));
  }

  moveProduct(index: number, step: number) {
    const ids = [...this.selectedIds()];
    const target = index + step;
    if (target < 0 || target >= ids.length) {
      return;
    }
    [ids[index], ids[target]] = [ids[target], ids[index]];
    this.selectedIds.set(ids);
  }

  tabHasErrors(tab: CollectionTab): boolean {
    const keys = Object.keys(this.errors());
    const fields: Record<CollectionTab, string[]> = {
      details: ['name', 'kicker', 'hero', 'sort_order'],
      story: ['intro', 'story'],
      products: ['product_ids'],
    };
    return keys.some(key => fields[tab].some(f => key === f || key.startsWith(f + '.') || key.startsWith(f + '[')));
  }

  save() {
    const errors: Record<string, string> = {};
    if (!this.model.name.trim()) {
      errors['name'] = 'Enter a name.';
    }
    if (!this.model.hero.src.trim()) {
      errors['hero.src'] = 'Enter the link of the header picture.';
    }
    this.errors.set(errors);
    if (Object.keys(errors).length) {
      this.activeTab.set(this.tabs.find(t => this.tabHasErrors(t.key))?.key ?? 'details');
      return;
    }
    this.model.product_ids = [...this.selectedIds()];
    this.saving.set(true);
    const request = this.isUpdate
      ? this.collectionService.updateCollection(this.collection!.id!, this.model)
      : this.collectionService.createCollection(this.model);
    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: res => {
        this.toastr.success(res.message || (this.isUpdate ? 'Collection saved.' : 'Collection created.'));
        this.collectionService.fetchCollections().subscribe();
        this.closed.emit();
      },
      error: err => {
        this.errors.set(fieldErrors(err));
        const tab = this.tabs.find(t => this.tabHasErrors(t.key));
        if (tab) {
          this.activeTab.set(tab.key);
        }
      },
    });
  }

  remove() {
    if (!this.collection?.id) {
      return;
    }
    this.saving.set(true);
    this.collectionService.deleteCollection(this.collection.id).pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.toastr.success('Collection deleted.');
        this.collectionService.fetchCollections().subscribe();
        this.closed.emit();
      },
    });
  }
}
