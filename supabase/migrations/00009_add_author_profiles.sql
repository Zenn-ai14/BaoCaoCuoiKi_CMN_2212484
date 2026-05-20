-- Migration: Create author_profiles table

CREATE TABLE public.author_profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  biography TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.author_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view author profiles" ON public.author_profiles
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage author profiles" ON public.author_profiles
  FOR ALL USING (public.is_admin());
