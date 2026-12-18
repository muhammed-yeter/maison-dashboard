import {HttpClient} from '@angular/common/http';
import {inject, Injectable, signal} from '@angular/core';
import {EMPTY, Observable, Subscription, expand, finalize, map, reduce, tap} from 'rxjs';
import {ApiResponse, PageModel} from '../models/api-response.model';
import {UploadedImageModel} from '../models/upload.model';
import {BulkDiscountModel, discountedPrice, ProductFiltersModel, ProductModel, ProductRowModel, VariantModel} from '../models/product.model';

export const LOW_STOCK = 5;
const PAGE_SIZE = 20;

import {environment} from '../../../environments/environment';
import {toParams} from '../../shared/utils/http.util';
@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private http = inject(HttpClient);
  private pageRequest?: Subscription;

  #products = signal<ProductRowModel[]>([]);
  readonly products = this.#products.asReadonly();
  #total = signal(0);
  readonly total = this.#total.asReadonly();
  #skip = signal(0);
  #limit = PAGE_SIZE;
  #hasMore = signal(true);
  readonly hasMore = this.#hasMore.asReadonly();
  #isLoading = signal(false);
  readonly isLoading = this.#isLoading.asReadonly();
  search = signal('');
  filters = signal<ProductFiltersModel>({category: '', active: '', stock: '', sort: ''});
  selectedProductId = signal<number | null>(null);

  reload() {
    this.pageRequest?.unsubscribe();
    this.#skip.set(0);
    this.#hasMore.set(true);
    this.#products.set([]);
    this.#total.set(0);
    this.loadNextPage();
  }

  loadNextPage() {
    if (this.isLoading() || !this.hasMore()) {
      return;
    }
    const filters = this.filters();
    const skip = this.#skip();
    this.#isLoading.set(true);
    this.pageRequest = this.http.get<ApiResponse<PageModel<ProductRowModel>>>(environment.get_products_url, {params: toParams({
      q: this.search(),
      category: filters.category,
      active: filters.active,
      stock: filters.stock,
      sort: filters.sort,
      low_stock: LOW_STOCK,
      skip,
      limit: this.#limit,
    })}).pipe(map(res => res.data), finalize(() => this.#isLoading.set(false))).subscribe({
      next: result => {
        this.#products.update(list => skip === 0 ? result.items : [...list, ...result.items]);
        this.#total.set(result.total);
        this.#skip.set(skip + result.items.length);
        this.#hasMore.set(skip + result.items.length < result.total);
      },
    });
  }

  refreshProducts(): Observable<ProductRowModel[]> {
    const pageOf = (skip: number) => this.http.get<ApiResponse<PageModel<ProductRowModel>>>(environment.get_products_url, {params: toParams({sort: 'name', skip, limit: 100})}).pipe(map(res => res.data));
    return pageOf(0).pipe(
      expand(result => result.skip + result.items.length < result.total && result.items.length > 0 ? pageOf(result.skip + result.items.length) : EMPTY),
      reduce((rows, result) => [...rows, ...result.items], [] as ProductRowModel[])
    );
  }

  getProduct(id: number): Observable<ProductModel> {
    return this.http.get<ApiResponse<ProductModel>>(environment.get_product_url, {params: toParams({product_id: id})}).pipe(map(res => res.data));
  }

  createProduct(model: ProductModel): Observable<ProductModel> {
    return this.http.post<ApiResponse<ProductModel>>(environment.create_product_url, toInput(model)).pipe(map(res => res.data));
  }

  updateProduct(id: number, model: ProductModel): Observable<ProductModel> {
    return this.http.post<ApiResponse<ProductModel>>(environment.update_product_url, {product_id: id, ...toInput(model)}).pipe(map(res => res.data));
  }

  hideOrShowProduct(id: number, body: { is_active?: boolean; is_new?: boolean }): Observable<ProductModel> {
    return this.http.post<ApiResponse<ProductModel>>(environment.hide_or_show_product_url, {product_id: id, ...body}).pipe(
      map(res => res.data),
      tap(product => this.#products.update(list => list.map(row =>
        row.id === id ? {...row, is_active: product.is_active, is_new: product.is_new} : row)))
    );
  }

  deleteProduct(id: number): Observable<null> {
    return this.http.post<ApiResponse<null>>(environment.delete_product_url, {product_id: id}).pipe(
      map(res => res.data),
      tap(() => {
        this.#products.update(list => list.filter(row => row.id !== id));
        this.#total.update(total => Math.max(0, total - 1));
        this.#skip.update(skip => Math.max(0, skip - 1));
        if (this.selectedProductId() === id) {
          this.selectedProductId.set(null);
        }
      })
    );
  }

  bulkDiscount(body: BulkDiscountModel): Observable<{ updated: number }> {
    return this.http.post<ApiResponse<{ updated: number }>>(environment.bulk_discount_url, body).pipe(map(res => res.data));
  }

  updateVariant(variant_id: number, body: { stock?: number; sku?: string }): Observable<VariantModel> {
    return this.http.post<ApiResponse<VariantModel>>(environment.update_variant_url, {variant_id, ...body}).pipe(map(res => res.data));
  }

  uploadProductImage(file: File): Observable<UploadedImageModel> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<ApiResponse<UploadedImageModel>>(environment.upload_product_image_url, form).pipe(map(res => res.data));
  }

  upsertRow(product: ProductModel) {
    if (!product.id || !product.category) {
      return;
    }
    const row: ProductRowModel = {
      id: product.id,
      name: product.name,
      price: Number(product.price),
      discount_type: product.discount_type,
      discount_amount: product.discount_amount,
      final_price: product.final_price ?? discountedPrice(Number(product.price), product.discount_type, product.discount_amount),
      gender: product.gender,
      is_active: product.is_active,
      is_new: product.is_new,
      created_at: product.created_at ?? new Date().toISOString(),
      category: product.category,
      image: product.images[0]?.url ?? null,
      image_fit_to_box: product.images[0]?.fit_to_box ?? false,
      stock: product.total_stock ?? product.variants.reduce((sum, v) => sum + v.stock, 0),
      variant_count: product.variants.length,
      out_of_stock: product.variants.filter(v => v.stock === 0).length,
      low_stock: product.variants.filter(v => v.stock <= LOW_STOCK).length,
    };
    const exists = this.products().some(r => r.id === row.id);
    if (exists) {
      this.#products.update(list => list.map(r => r.id === row.id ? row : r));
    } else {
      this.#products.update(list => [row, ...list]);
      this.#total.update(total => total + 1);
      this.#skip.update(skip => skip + 1);
    }
  }
}

function toInput(model: ProductModel) {
  return {
    name: model.name.trim(),
    category_id: model.category_id,
    gender: model.gender,
    price: model.price === null ? null : Number(model.price),
    discount_type: model.discount_type || null,
    discount_amount: !model.discount_type || model.discount_amount === null || (model.discount_amount as unknown) === '' ? null : Number(model.discount_amount),
    description: model.description,
    care: model.care,
    is_new: model.is_new,
    is_active: model.is_active,
    sizes: model.sizes,
    colours: model.colours.map(colour => ({
      id: colour.id,
      name: colour.name.trim(),
      hex: colour.hex,
      is_main: colour.is_main,
      price_override: colour.price_override === null || (colour.price_override as unknown) === '' ? null : Number(colour.price_override),
    })),
    images: model.images.map(image => ({
      url: image.url.trim(),
      alt: image.alt,
      width: Number(image.width) || undefined,
      height: Number(image.height) || undefined,
      colour: image.colour || null,
      fit_to_box: !!image.fit_to_box,
    })),
    details: model.details,
    collection_ids: model.collection_ids,
    variants: model.variants.map(variant => ({
      colour: variant.colour,
      size: variant.size,
      stock: Number(variant.stock) || 0,
      sku: variant.sku.trim() || undefined,
    })),
  };
}
