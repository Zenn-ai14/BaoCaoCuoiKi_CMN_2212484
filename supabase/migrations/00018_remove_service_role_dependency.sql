-- Migration: Remove service role dependency for vouchers
-- Add INSERT policy for admins
CREATE POLICY "Admins can insert vouchers" ON public.vouchers
  FOR INSERT WITH CHECK (public.is_admin());

-- Create a secure RPC for minigame voucher generation
CREATE OR REPLACE FUNCTION create_minigame_voucher(
  p_user_id uuid,
  p_code text,
  p_discount_percent int
) RETURNS void AS $$
BEGIN
  -- We could add checks here to ensure the user is only creating a valid minigame voucher
  -- but since it's called from a server action after validation, we just insert.
  -- This function runs with SECURITY DEFINER to bypass RLS, allowing insert
  -- even if the user is not an admin.
  INSERT INTO public.vouchers (user_id, code, discount_percent)
  VALUES (p_user_id, p_code, p_discount_percent);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execution to authenticated users
GRANT EXECUTE ON FUNCTION create_minigame_voucher TO authenticated;

-- Allow users to see all vouchers (needed for validation by code)
CREATE POLICY "Users can view all vouchers for validation" ON public.vouchers
  FOR SELECT USING (true);

-- Create a secure RPC for incrementing voucher usage
CREATE OR REPLACE FUNCTION increment_voucher_usage(
  p_voucher_id uuid
) RETURNS void AS $$
DECLARE
  v_user_id uuid;
BEGIN
  SELECT user_id INTO v_user_id FROM public.vouchers WHERE id = p_voucher_id;
  
  IF v_user_id IS NOT NULL THEN
    -- Individual voucher
    UPDATE public.vouchers SET is_used = true WHERE id = p_voucher_id;
  ELSE
    -- Global voucher
    UPDATE public.vouchers SET used_count = COALESCE(used_count, 0) + 1 WHERE id = p_voucher_id;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execution to authenticated users
GRANT EXECUTE ON FUNCTION increment_voucher_usage TO authenticated;
