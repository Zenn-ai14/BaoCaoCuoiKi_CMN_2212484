-- Migration: Add Blog (posts) and Reading Lists (reading_status)

-- 1. Blog Posts table
CREATE TABLE public.posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  content TEXT NOT NULL,
  excerpt TEXT,
  image_url TEXT,
  author_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  is_published BOOLEAN DEFAULT false,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published posts" ON public.posts
  FOR SELECT USING (is_published = true);

CREATE POLICY "Admins can manage posts" ON public.posts
  FOR ALL USING (public.is_admin());

-- 2. Reading Status table (Personal Reading Lists)
CREATE TYPE reading_status_type AS ENUM ('want_to_read', 'reading', 'read');

CREATE TABLE public.reading_status (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  book_id UUID REFERENCES public.books(id) ON DELETE CASCADE NOT NULL,
  status reading_status_type NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  PRIMARY KEY (user_id, book_id)
);

ALTER TABLE public.reading_status ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own reading status" ON public.reading_status
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view reading counts (optional)" ON public.reading_status
  FOR SELECT USING (true);
