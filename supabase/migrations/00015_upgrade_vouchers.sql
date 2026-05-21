-- Migration: Upgrade Vouchers
-- Allow global vouchers
ALTER TABLE public.vouchers ALTER COLUMN user_id DROP NOT NULL;

-- Remove the old check constraint (need to find its name, usually vouchers_discount_percent_check)
DO $$
DECLARE
  constraint_name text;
BEGIN
  SELECT conname INTO constraint_name
  FROM pg_constraint
  WHERE conrelid = 'public.vouchers'::regclass AND contype = 'c' AND conname LIKE '%discount_percent%';

  IF constraint_name IS NOT NULL THEN
    EXECUTE 'ALTER TABLE public.vouchers DROP CONSTRAINT ' || constraint_name;
  END IF;
END $$;

ALTER TABLE public.vouchers ALTER COLUMN discount_percent DROP NOT NULL;
ALTER TABLE public.vouchers ADD CONSTRAINT vouchers_discount_percent_check CHECK (discount_percent IS NULL OR (discount_percent >= 0 AND discount_percent <= 100));

-- Add new columns for new voucher types
ALTER TABLE public.vouchers ADD COLUMN discount_amount INTEGER DEFAULT 0;
ALTER TABLE public.vouchers ADD COLUMN is_freeship BOOLEAN DEFAULT false;
ALTER TABLE public.vouchers ADD COLUMN max_uses INTEGER DEFAULT 1;
ALTER TABLE public.vouchers ADD COLUMN used_count INTEGER DEFAULT 0;
ALTER TABLE public.vouchers ADD COLUMN expires_at TIMESTAMPTZ;
ALTER TABLE public.vouchers ADD COLUMN min_order_value INTEGER DEFAULT 0;

-- Update RLS policies
-- We'll just drop the old select policy and create a new one to allow selecting global vouchers
DROP POLICY IF EXISTS "Users can view their own vouchers" ON public.vouchers;
CREATE POLICY "Users can view their own and global vouchers" ON public.vouchers
  FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);
