import {UserModel, UserRole} from './user.model';
import {OrderModel} from './order.model';

export interface CustomerModel {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  role: UserRole;
  newsletter: boolean;
  created_at: string;
  order_count: number;
  total_spent: number;
  last_order_at: string | null;
  blocked: boolean;
}

export interface AddressModel {
  id: number;
  label: string;
  first_name: string;
  last_name: string;
  phone: string;
  address: string;
  city: string;
  postcode: string;
  country: string;
  is_default: boolean;
}

export interface CustomerDetailModel {
  user: UserModel;
  addresses: AddressModel[];
  orders: OrderModel[];
  stats: {
    order_count: number;
    total_spent: number;
    average_order: number;
    first_order_at: string | null;
    last_order_at: string | null;
  };
  block: { blocked: boolean; blocked_at: string | null; reason: string };
}

export interface CustomerCardModel {
  full_name: string;
  email?: string;
  phone?: string;
}
