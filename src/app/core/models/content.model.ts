export interface InfoSectionModel {
  heading: string;
  body?: string[];
  list?: string[];
}

export type InfoPageKey = 'about' | 'delivery-returns' | 'faq' | 'privacy' | 'terms' | 'size-guide';

export interface InfoPageModel {
  page_key: InfoPageKey;
  name: string;
  eyebrow: string;
  title: string;
  intro: string;
  accordion: boolean;
  updated: string;
  sections: InfoSectionModel[];
  updated_at: string | null;
}

export type SizeTableKey = 'women' | 'men' | 'denim';

export interface SizeTableModel {
  key: SizeTableKey;
  title: string;
  caption: string;
  headers: string[];
  rows: string[][];
  updated_at?: string | null;
}

export type BannerPlacement = 'hero' | 'feature';

export interface HomeBannerModel {
  placement: BannerPlacement;
  is_active: boolean;
  collection_id: number | null;
  updated_at?: string | null;
}

export type HomeBannersModel = Record<BannerPlacement, HomeBannerModel | null>;

export const CONTENT_PLACEHOLDERS: { token: string; meaning: string }[] = [
  {token: '{store_name}', meaning: 'the store name'},
  {token: '{free_shipping_from}', meaning: 'the free delivery amount'},
  {token: '{standard_delivery}', meaning: 'the standard delivery price'},
  {token: '{express_delivery}', meaning: 'the express delivery price'},
  {token: '{returns_days}', meaning: 'the return window in days'},
  {token: '{support_email}', meaning: 'the support email address'},
];
