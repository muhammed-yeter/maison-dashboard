export interface ApiResponse<T> {
  status: boolean;
  data: T;
  message?: string;
  errors?: Record<string, string>;
  code?: number;
}

export interface PageModel<T> {
  items: T[];
  total: number;
  skip: number;
  limit: number;
}
