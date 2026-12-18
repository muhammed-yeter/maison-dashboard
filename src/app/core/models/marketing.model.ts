import {PageModel} from './api-response.model';

export interface SubscriberModel {
  id: number;
  email: string;
  subscribed_at: string;
  customer: { id: number; name: string } | null;
}

export interface SubscriberPageModel extends PageModel<SubscriberModel> {
  all_total: number;
}

export type ReviewStatus = 'pending' | 'approved' | 'hidden';

export const REVIEW_STATUS_LABELS: Record<ReviewStatus, string> = {
  pending: 'Waiting',
  approved: 'Shown',
  hidden: 'Hidden',
};

export interface ReviewModel {
  id: number;
  product_id: number;
  product_name: string;
  product_image: string | null;
  product_image_fit_to_box: boolean;
  author: string;
  rating: number;
  title: string;
  body: string;
  status: ReviewStatus;
  date: string;
  created_at: string;
  user_id: number | null;
  email: string | null;
}

export interface ReviewPageModel extends PageModel<ReviewModel> {
  status_counts: Record<ReviewStatus, number>;
}

export type PromoKind = 'percent' | 'fixed';
export type PromoState = 'live' | 'off' | 'scheduled' | 'ended' | 'used-up';

export const PROMO_STATE_LABELS: Record<PromoState, string> = {
  live: 'Live',
  off: 'Off',
  scheduled: 'Starts later',
  ended: 'Ended',
  'used-up': 'Used up',
};

export interface PromoInputModel {
  code: string;
  description: string;
  kind: PromoKind;
  value: number | null;
  min_subtotal: number | null;
  starts_on: string | null;
  ends_on: string | null;
  max_uses: number | null;
  once_per_customer: boolean;
  is_active: boolean;
}

export interface PromoModel extends PromoInputModel {
  id: number;
  value: number;
  min_subtotal: number;
  used_count: number;
  created_at: string;
  state: PromoState;
  order_count: number;
  discount_given: number;
}
