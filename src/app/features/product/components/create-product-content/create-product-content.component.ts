import {Component, computed, EventEmitter, inject, Input, OnChanges, OnInit, Output, signal, SimpleChanges} from '@angular/core';
import {NgClass} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {ToastrService} from 'ngx-toastr';
import {finalize} from 'rxjs';
import {ProductService} from '../../../../core/services/product.service';
import {CategoryService} from '../../../../core/services/category.service';
import {CollectionService} from '../../../../core/services/collection.service';
import {SettingsService} from '../../../../core/services/settings.service';
import {fieldErrors} from '../../../../shared/utils/http.util';
import {discountedPrice, DiscountType, emptyProduct, ProductColourModel, ProductModel, VariantModel} from '../../../../core/models/product.model';
import {ImageUploadComponent} from '../../../../shared/components/image-upload/image-upload.component';
import {UploadedImageModel} from '../../../../core/models/upload.model';
import {MoneyPipe} from '../../../../shared/pipes/money.pipe';
import {PageTitleComponent} from '../../../../shared/components/page-title/page-title.component';
import {ButtonTabComponent} from '../../../../shared/components/button-tab/button-tab.component';
import {AlertDialogComponent} from '../../../../shared/components/alert-dialog/alert-dialog.component';
import {CategoryButtonComponent} from '../../../../shared/components/category-button/category-button.component';
import {ChipInputComponent} from '../../../../shared/components/chip-input/chip-input.component';
import {FieldErrorComponent} from '../../../../shared/components/field-error/field-error.component';
import {ProductImageComponent} from '../../../../shared/components/product-image/product-image.component';
import {NoDataComponent} from '../../../../shared/components/no-data/no-data.component';

type ProductTab = 'details' | 'category' | 'pricing' | 'variants' | 'images';

const TAB_FIELDS: Record<ProductTab, string[]> = {
  details: ['name', 'gender', 'description', 'care', 'details', 'is_new', 'is_active'],
  category: ['category_id', 'collection_ids'],
  pricing: ['price', 'discount_type', 'discount_amount', 'colours[].price_override'],
  variants: ['sizes', 'colours', 'variants'],
  images: ['images'],
};

const HEX = /^#[0-9a-fA-F]{6}$/;

@Component({
  selector: 'app-create-product-content',
  imports: [
    NgClass,
    FormsModule,
    PageTitleComponent,
    ButtonTabComponent,
    AlertDialogComponent,
    CategoryButtonComponent,
    ChipInputComponent,
    FieldErrorComponent,
    ProductImageComponent,
    ImageUploadComponent,
    MoneyPipe,
    NoDataComponent,
  ],
  templateUrl: './create-product-content.component.html',
  styleUrl: './create-product-content.component.css'
})
export class CreateProductContentComponent implements OnInit, OnChanges {
  private productService = inject(ProductService);
  private toastr = inject(ToastrService);
  categoryService = inject(CategoryService);
  collectionService = inject(CollectionService);
  settingsService = inject(SettingsService);

  @Input() isUpdate: boolean = false;
  @Input() product_id: number | null = null;
  @Output() closed = new EventEmitter<void>();
  @Output() saved = new EventEmitter<ProductModel>();
  @Output() deleted = new EventEmitter<void>();

  tabs: { key: ProductTab; title: string }[] = [
    {key: 'details', title: 'Details'},
    {key: 'category', title: 'Category'},
    {key: 'pricing', title: 'Pricing'},
    {key: 'variants', title: 'Variants'},
    {key: 'images', title: 'Images'},
  ];
  activeTab = signal<ProductTab>('details');

  product: ProductModel = emptyProduct();
  loading = signal(false);
  saving = signal(false);
  deleting = signal(false);
  errors = signal<Record<string, string>>({});
  bulkStock: number | null = null;

  errorCount = computed(() => Object.keys(this.errors()).length);

  ngOnInit() {
    if (!this.categoryService.loaded()) {
      this.categoryService.fetchCategories().subscribe();
    }
    if (!this.collectionService.loaded()) {
      this.collectionService.fetchCollections().subscribe();
    }
    if (!this.isUpdate) {
      this.product = emptyProduct();
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['product_id'] && this.isUpdate && this.product_id) {
      this.load(this.product_id);
    }
  }

  load(id: number) {
    this.loading.set(true);
    this.errors.set({});
    this.productService.getProduct(id).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: product => {
        this.product = structuredClone(product);
      },
    });
  }

  tabHasErrors(tab: ProductTab): boolean {
    const keys = Object.keys(this.errors());
    return keys.some(key => TAB_FIELDS[tab].some(field => {
      const base = field.replace('[]', '');
      if (field.includes('[]')) {
        return key.startsWith(base.split('.')[0] + '[') && key.endsWith(field.split('.').pop()!);
      }
      return key === field || key.startsWith(field + '[') || key.startsWith(field + '.');
    }));
  }

  selectCategory(id: number | undefined) {
    if (id !== undefined) {
      this.product.category_id = id;
    }
  }

  toggleCollection(id: number | undefined) {
    if (id === undefined) {
      return;
    }
    const ids = this.product.collection_ids;
    this.product.collection_ids = ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id];
  }

  setSizes(sizes: string[]) {
    this.product.sizes = sizes;
    this.syncVariants();
  }

  addColour() {
    const colours = this.product.colours;
    colours.push({name: '', hex: '#000000', is_main: colours.length === 0, price_override: null});
  }

  removeColour(index: number) {
    const [removed] = this.product.colours.splice(index, 1);
    if (removed?.is_main && this.product.colours.length) {
      this.product.colours[0].is_main = true;
    }
    this.syncVariants();
  }

  setMainColour(index: number) {
    this.product.colours.forEach((colour, i) => colour.is_main = i === index);
  }

  renameColour(colour: ProductColourModel, name: string) {
    const oldKey = colour.name.trim().toLowerCase();
    colour.name = name;
    if (oldKey) {
      this.product.variants.forEach(variant => {
        if (variant.colour.trim().toLowerCase() === oldKey) {
          variant.colour = name;
        }
      });
      this.product.images.forEach(image => {
        if (image.colour && image.colour.trim().toLowerCase() === oldKey) {
          image.colour = name;
        }
      });
    }
    this.syncVariants();
  }

  syncVariants() {
    const existing = new Map<string, VariantModel>();
    for (const variant of this.product.variants) {
      existing.set(`${variant.colour.trim().toLowerCase()}|${variant.size}`, variant);
    }
    const next: VariantModel[] = [];
    for (const colour of this.product.colours) {
      const name = colour.name.trim();
      if (!name) {
        continue;
      }
      for (const size of this.product.sizes) {
        const found = existing.get(`${name.toLowerCase()}|${size}`);
        next.push(found ? {...found, colour: name} : {colour: name, size, sku: '', stock: 0});
      }
    }
    this.product.variants = next;
  }

  variantsOf(colour: ProductColourModel): VariantModel[] {
    const key = colour.name.trim().toLowerCase();
    return this.product.variants.filter(v => v.colour.trim().toLowerCase() === key);
  }

  applyBulkStock() {
    if (this.bulkStock === null || this.bulkStock < 0) {
      return;
    }
    this.product.variants.forEach(v => v.stock = Math.floor(Number(this.bulkStock)));
  }

  total_stock(): number {
    return this.product.variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
  }

  addImage(colour: string | null = null) {
    const alt = colour ? `${this.product.name} in ${colour}` : this.product.name;
    this.product.images.push({url: '', alt, width: 1200, height: 1500, colour, fit_to_box: false});
  }

  colourNames(): string[] {
    return this.product.colours.map(c => c.name.trim()).filter(Boolean);
  }

  imagesOf(name: string): number {
    const key = name.trim().toLowerCase();
    return this.product.images.filter(i => (i.colour ?? '').trim().toLowerCase() === key).length;
  }

  sharedImages(): number {
    return this.product.images.filter(i => !i.colour).length;
  }

  addUploaded(image: UploadedImageModel, colour: string | null = null) {
    const alt = colour ? `${this.product.name} in ${colour}` : this.product.name;
    this.product.images.push({url: image.url, alt, width: image.width || 1200, height: image.height || 1500, colour, fit_to_box: false});
  }

  useUploaded(index: number, image: UploadedImageModel) {
    const target = this.product.images[index];
    target.url = image.url;
    target.width = image.width || target.width;
    target.height = image.height || target.height;
  }

  setDiscountType(type: DiscountType | null) {
    this.product.discount_type = type;
    if (!type) {
      this.product.discount_amount = null;
    }
  }

  finalPrice(base: number | null = this.product.price): number | null {
    if (base === null || (base as unknown) === '' || !(Number(base) > 0)) {
      return null;
    }
    const amount = this.product.discount_amount === null || (this.product.discount_amount as unknown) === '' ? null : Number(this.product.discount_amount);
    return discountedPrice(Number(base), this.product.discount_type, amount);
  }

  removeImage(index: number) {
    this.product.images.splice(index, 1);
  }

  moveImage(index: number, step: number) {
    const target = index + step;
    const images = this.product.images;
    if (target < 0 || target >= images.length) {
      return;
    }
    [images[index], images[target]] = [images[target], images[index]];
  }

  private validate(): Record<string, string> {
    const p = this.product;
    const errors: Record<string, string> = {};
    if (!p.name.trim()) {
      errors['name'] = 'Enter a name.';
    }
    if (!p.category_id) {
      errors['category_id'] = 'Choose a category.';
    }
    if (p.price === null || (p.price as unknown) === '' || Number(p.price) <= 0) {
      errors['price'] = 'Enter a price above 0.';
    }
    if (p.discount_type) {
      const amount = Number(p.discount_amount);
      const prices = [Number(p.price), ...p.colours.map(c => c.price_override).filter(v => v !== null && (v as unknown) !== '').map(Number)];
      if (p.discount_amount === null || (p.discount_amount as unknown) === '' || !(amount > 0)) {
        errors['discount_amount'] = 'Enter a discount above 0.';
      } else if (p.discount_type === 'percentage' && amount >= 100) {
        errors['discount_amount'] = 'A percentage discount must be below 100.';
      } else if (p.discount_type === 'price' && prices.some(price => amount >= price)) {
        errors['discount_amount'] = 'The discount must be below every price of this product.';
      }
    }
    if (!p.sizes.length) {
      errors['sizes'] = 'Add at least one size.';
    }
    if (!p.colours.length) {
      errors['colours'] = 'Add at least one colour.';
    }
    const names = new Set<string>();
    p.colours.forEach((colour, i) => {
      const name = colour.name.trim().toLowerCase();
      if (!name) {
        errors[`colours[${i}].name`] = 'Enter a colour name.';
      } else if (names.has(name)) {
        errors[`colours[${i}].name`] = 'Two colours have this name.';
      }
      names.add(name);
      if (!HEX.test(colour.hex)) {
        errors[`colours[${i}].hex`] = 'Use a colour like #1A2B3C.';
      }
    });
    if (p.is_active && !p.images.length) {
      errors['images'] = 'Add at least one picture before showing this product in the shop, or turn off Show on the shop.';
    }
    p.images.forEach((image, i) => {
      if (!image.url.trim()) {
        errors[`images[${i}].url`] = 'Enter the picture link, or remove this row.';
      }
      if (image.colour && !names.has(image.colour.trim().toLowerCase())) {
        errors[`images[${i}].colour`] = 'That colour was removed. Pick another colour, or All colours.';
      }
    });
    p.variants.forEach((variant, i) => {
      if (!Number.isInteger(Number(variant.stock)) || Number(variant.stock) < 0) {
        errors[`variants[${i}].stock`] = 'Stock is a whole number, 0 or more.';
      }
    });
    return errors;
  }

  save() {
    this.syncVariants();
    const errors = this.validate();
    this.errors.set(errors);
    if (Object.keys(errors).length) {
      this.goToFirstError();
      this.toastr.warning('Some fields need a fix before saving.');
      return;
    }
    this.saving.set(true);
    const request = this.isUpdate && this.product.id
      ? this.productService.updateProduct(this.product.id, this.product)
      : this.productService.createProduct(this.product);
    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: product => {
        this.product = structuredClone(product);
        this.errors.set({});
        this.toastr.success(this.isUpdate ? 'Changes saved.' : 'Product created.');
        this.saved.emit(product);
      },
      error: err => {
        this.errors.set(fieldErrors(err));
        this.goToFirstError();
      }
    });
  }

  private goToFirstError() {
    const tab = this.tabs.find(t => this.tabHasErrors(t.key));
    if (tab) {
      this.activeTab.set(tab.key);
    }
  }

  deleteProduct() {
    if (!this.product.id) {
      return;
    }
    this.deleting.set(true);
    this.productService.deleteProduct(this.product.id).pipe(finalize(() => this.deleting.set(false))).subscribe({
      next: () => {
        this.toastr.success('Product deleted.');
        this.deleted.emit();
      }
    });
  }

  error(key: string): string {
    return this.errors()[key] ?? '';
  }
}
