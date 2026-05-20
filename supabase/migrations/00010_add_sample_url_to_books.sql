-- Migration: Add sample_url to books table

ALTER TABLE public.books
ADD COLUMN sample_url TEXT;
