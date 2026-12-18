export interface StoreSettingsModel {
  store_name: string;
  currency: string;
  free_shipping_from: number;
  shipping: { standard: number; express: number };
  returns_days: number;
  low_stock_at: number;
  updated_at?: string;
}

export interface CurrencyModel {
  code: string;
  name: string;
}
