-- Migration: Add voucher to orders
ALTER TABLE public.orders ADD COLUMN voucher_id UUID REFERENCES public.vouchers(id) ON DELETE SET NULL;
ALTER TABLE public.orders ADD COLUMN discount_amount DECIMAL(10, 2) DEFAULT 0;
