import {OrderStatus, OrderStatusCounts} from './order.model';

export interface DashboardOrderModel {
  number: string;
  placed_at: string;
  email: string;
  customer_name: string;
  item_count: number;
  total: number;
  currency: string;
  status: OrderStatus;
}

export interface DashboardModel {
  period: { days: number; from: string; currency: string };
  revenue: { period: number; previous: number; all_time: number; change: number | null };
  orders: { period: number; previous: number; all_time: number; change: number | null; by_status: OrderStatusCounts };
  average_order_value: number;
  customers: { total: number; new: number; active: number };
  low_stock: {
    threshold: number;
    count: number;
    items: { variant_id: number; product_id: number; name: string; colour: string; size: string; sku: string; stock: number }[];
  };
  recent_orders: DashboardOrderModel[];
  top_products: { product_id: number; name: string; image: string | null; image_fit_to_box: boolean; units: number; revenue: number }[];
  sales_by_day: { date: string; revenue: number; orders: number }[];
  open_messages: number;
  pending_reviews: number;
  customer_cancellations: number;
}
