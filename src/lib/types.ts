export type Product = {
  id: string;
  externalId?: string | null;
  name: string;
  description?: string | null;
  price: number;
  originalPrice?: number | null;
  image?: string | null;
  images?: string[];
  category?: string | null;
  badge?: string | null;
  badgeText?: string | null;
  stock?: number | null;
  reviews?: Array<{ id?: string; author?: string; rating: number; text?: string }>;
};

export type ProductListResponse = {
  total: number;
  page: number;
  pageSize: number;
  items: Product[];
};
