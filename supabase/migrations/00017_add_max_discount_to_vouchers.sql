-- Migration: Add max_discount_amount to vouchers
ALTER TABLE public.vouchers ADD COLUMN max_discount_amount INTEGER;
