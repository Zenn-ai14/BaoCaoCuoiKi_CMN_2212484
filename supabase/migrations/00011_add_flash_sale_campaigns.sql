-- Migration: Create campaigns table for Flash Sales

CREATE TABLE public.campaigns (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  discount_percent INTEGER NOT NULL CHECK (discount_percent > 0 AND discount_percent <= 100),
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  CONSTRAINT valid_dates CHECK (end_at > start_at)
);

-- Table to link books to campaigns
CREATE TABLE public.campaign_books (
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE,
  book_id UUID REFERENCES public.books(id) ON DELETE CASCADE,
  PRIMARY KEY (campaign_id, book_id)
);

ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_books ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active campaigns" ON public.campaigns
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage campaigns" ON public.campaigns
  FOR ALL USING (public.is_admin());

CREATE POLICY "Anyone can view campaign books" ON public.campaign_books
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage campaign books" ON public.campaign_books
  FOR ALL USING (public.is_admin());
