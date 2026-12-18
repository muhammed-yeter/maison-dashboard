export type Gender = 'women' | 'men' | 'unisex';
export type DiscountType = 'price' | 'percentage';

export interface ProductRowModel {
  id: number;
  name: string;
  price: number;
  discount_type: DiscountType | null;
  discount_amount: number | null;
  final_price: number;
  gender: Gender;
  is_active: boolean;
  is_new: boolean;
  created_at: string;
  category: { id: number; name: string };
  image: string | null;
  image_fit_to_box: boolean;
  stock: number;
  variant_count: number;
  out_of_stock: number;
  low_stock: number;
}

export interface ProductColourModel {
  id?: number;
  name: string;
  hex: string;
  is_main: boolean;
  price_override: number | null;
}

export interface ProductImageInputModel {
  url: string;
  alt: string;
  width: number;
  height: number;
  colour: string | null;
  fit_to_box: boolean;
}

export interface VariantModel {
  id?: number;
  colour_id?: number;
  colour: string;
  size: string;
  sku: string;
  stock: number;
}

export interface ProductModel {
  id?: number;
  name: string;
  category_id: number | null;
  category?: { id: number; name: string };
  gender: Gender;
  price: number | null;
  discount_type: DiscountType | null;
  discount_amount: number | null;
  final_price?: number;
  description: string;
  care: string;
  rating?: number;
  is_new: boolean;
  is_active: boolean;
  created_at?: string;
  sizes: string[];
  colours: ProductColourModel[];
  images: ProductImageInputModel[];
  details: string[];
  collection_ids: number[];
  variants: VariantModel[];
  total_stock?: number;
  review_count?: number;
}

export interface ProductFiltersModel {
  category: string;
  active: '' | 'true' | 'false';
  stock: '' | 'low' | 'out';
  sort: '' | 'name' | 'price-asc' | 'price-desc' | 'stock-asc' | 'newest';
}

export function emptyProduct(): ProductModel {
  return {
    name: '',
    category_id: null,
    gender: 'unisex',
    price: null,
    discount_type: null,
    discount_amount: null,
    description: '',
    care: '',
    is_new: false,
    is_active: true,
    sizes: [],
    colours: [],
    images: [],
    details: [],
    collection_ids: [],
    variants: [],
  };
}

export function discountedPrice(price: number, type: DiscountType | null, amount: number | null): number {
  if (!type || amount === null || amount === undefined) return price;
  const off = type === 'price' ? amount : price * amount / 100;
  return Math.round((price - off) * 100) / 100;
}

export interface BulkDiscountModel {
  target: 'category' | 'collection';
  id: number;
  discount_type: DiscountType | null;
  discount_amount: number | null;
}
