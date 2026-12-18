export interface ProductImageModel {
  src: string;
  alt: string;
  width: number;
  height: number;
  fit_to_box: boolean;
}

export interface CollectionModel {
  id?: number;
  name: string;
  kicker: string;
  intro: string;
  story: string[];
  hero: ProductImageModel;
  product_ids: number[];
  product_count?: number;
  sort_order: number;
  is_published: boolean;
  published_at?: string | null;
  notify?: boolean;
}
