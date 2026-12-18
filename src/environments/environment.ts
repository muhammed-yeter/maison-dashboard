const baseURL = 'http://localhost:5080';
const storefrontURL = 'http://localhost:4200';

export const environment = {
  production: false,
  baseURL: baseURL,
  storefront_url: storefrontURL,

  login_url: baseURL + '/auth/login',
  me_url: baseURL + '/auth/me',
  logout_url: baseURL + '/auth/logout',

  get_dashboard_url: baseURL + '/dashboard/get_dashboard',

  get_orders_url: baseURL + '/order/get_orders',
  get_order_url: baseURL + '/order/get_order',
  change_order_status_url: baseURL + '/order/change_order_status',

  get_customers_url: baseURL + '/customer/get_customers',
  get_customer_url: baseURL + '/customer/get_customer',
  change_customer_role_url: baseURL + '/customer/change_role',
  block_customer_url: baseURL + '/customer/block',

  get_products_url: baseURL + '/product/get_products',
  get_product_url: baseURL + '/product/get_product',
  create_product_url: baseURL + '/product/create',
  update_product_url: baseURL + '/product/update',
  hide_or_show_product_url: baseURL + '/product/hide_or_show',
  delete_product_url: baseURL + '/product/delete',
  update_variant_url: baseURL + '/product/update_variant',
  bulk_discount_url: baseURL + '/product/bulk_discount',
  upload_product_image_url: baseURL + '/product/upload_image',

  get_categories_url: baseURL + '/category/get_categories',
  create_category_url: baseURL + '/category/create',
  update_category_url: baseURL + '/category/update',
  delete_category_url: baseURL + '/category/delete',

  get_collections_url: baseURL + '/collection/get_collections',
  create_collection_url: baseURL + '/collection/create',
  update_collection_url: baseURL + '/collection/update',
  delete_collection_url: baseURL + '/collection/delete',
  upload_collection_image_url: baseURL + '/collection/upload_image',

  get_contact_forms_url: baseURL + '/contact/get_contact_forms',
  get_contact_counts_url: baseURL + '/contact/get_counts',
  get_contact_form_url: baseURL + '/contact/get_contact_form',
  reply_contact_form_url: baseURL + '/contact/reply',
  change_contact_status_url: baseURL + '/contact/change_status',
  delete_contact_form_url: baseURL + '/contact/delete',

  get_pages_url: baseURL + '/content/get_pages',
  update_page_url: baseURL + '/content/update_page',
  get_size_tables_url: baseURL + '/content/get_size_tables',
  update_size_table_url: baseURL + '/content/update_size_table',
  get_banners_url: baseURL + '/content/get_banners',
  update_banner_url: baseURL + '/content/update_banner',

  get_subscribers_url: baseURL + '/newsletter/get_subscribers',
  export_subscribers_url: baseURL + '/newsletter/export',
  delete_subscriber_url: baseURL + '/newsletter/delete',

  get_promo_codes_url: baseURL + '/promo_code/get_promo_codes',
  get_promo_code_url: baseURL + '/promo_code/get_promo_code',
  create_promo_code_url: baseURL + '/promo_code/create',
  update_promo_code_url: baseURL + '/promo_code/update',
  toggle_promo_code_url: baseURL + '/promo_code/toggle',
  delete_promo_code_url: baseURL + '/promo_code/delete',

  get_reviews_url: baseURL + '/review/get_reviews',
  change_review_status_url: baseURL + '/review/change_status',
  delete_review_url: baseURL + '/review/delete',

  get_settings_url: baseURL + '/settings/get_settings',
  update_settings_url: baseURL + '/settings/update',
};
