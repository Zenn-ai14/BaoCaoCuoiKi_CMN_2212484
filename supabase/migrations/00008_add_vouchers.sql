CREATE TABLE public.vouchers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  code TEXT NOT NULL UNIQUE,
  discount_percent INTEGER NOT NULL CHECK (discount_percent > 0 AND discount_percent <= 100),
  is_used BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- RLS Policies
ALTER TABLE public.vouchers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own vouchers" ON public.vouchers
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all vouchers" ON public.vouchers
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can update all vouchers" ON public.vouchers
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "Admins can delete vouchers" ON public.vouchers
  FOR DELETE USING (public.is_admin());

-- For inserting new vouchers when winning minigame, we need a policy or bypass RLS using service role.
-- We will bypass RLS using Supabase Admin Client in Server Action.
