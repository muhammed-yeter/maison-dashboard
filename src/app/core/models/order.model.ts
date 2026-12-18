export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type OrderStatusFilter = OrderStatus | 'all';

export const ORDER_STATUSES: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export interface ShippingAddressModel {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postcode: string;
  country: string;
}

export interface OrderLineModel {
  product_id: number | null;
  name: string;
  colour: string;
  size: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  image: string;
  image_fit_to_box: boolean;
  sku: string;
  variant_id: number | null;
}

export interface OrderRowModel {
  id: number;
  number: string;
  placed_at: string;
  email: string;
  customer_name: string;
  user_id: number | null;
  item_count: number;
  total: number;
  currency: string;
  status: OrderStatus;
  delivery: 'standard' | 'express';
  status_changed_at: string;
  promo_code: string | null;
  discount: number;
  cancelled_by_customer: boolean;
}

export interface OrderHistoryModel {
  status: OrderStatus;
  note: string | null;
  changed_at: string;
  changed_by: string | null;
  changed_by_user_id: number | null;
}

export interface OrderModel {
  id: number;
  number: string;
  placed_at: string;
  user_id: number | null;
  email: string;
  lines: OrderLineModel[];
  subtotal: number;
  discount: number;
  promo_code: string | null;
  shipping: number;
  total: number;
  currency: string;
  delivery: 'standard' | 'express';
  status: OrderStatus;
  ship_to: ShippingAddressModel;
}

export interface OrderDetailModel extends OrderModel {
  status_changed_at: string;
  allowed_statuses: OrderStatus[];
  cancelled_by_customer: boolean;
  history: OrderHistoryModel[];
  customer: {
    id: number; email: string; first_name: string; last_name: string; phone: string;
    created_at: string; order_count: number;
  } | null;
}

export type OrderStatusCounts = Record<OrderStatus, number>;
