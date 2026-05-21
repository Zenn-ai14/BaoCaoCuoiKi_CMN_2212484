export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface User {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  role: 'admin' | 'customer';
}

export interface Book {
  id: string;
  title: string;
  author: string;
  description?: string;
  price: number;
  stock_quantity: number;
  cover_image_url?: string;
  category_id?: string;
  sample_url?: string;
  average_rating: number;
  created_at: string;
}

export interface CartItem {
  id: string; // Same as book id
  title: string;
  price: number;
  quantity: number;
  cover_image_url?: string;
}

export interface Voucher {
  id: string;
  user_id?: string | null;
  code: string;
  discount_percent?: number | null;
  discount_amount?: number | null;
  max_discount_amount?: number | null;
  is_freeship?: boolean;
  max_uses?: number;
  used_count?: number;
  expires_at?: string | null;
  min_order_value?: number;
  is_used: boolean;
  created_at: string;
}

