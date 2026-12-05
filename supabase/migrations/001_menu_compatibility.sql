-- ============================================================
-- SNACKCHAT ~SRN
-- Additive menu compatibility migration
-- ============================================================

ALTER TABLE public.menu_items
  ADD COLUMN IF NOT EXISTS subcategory text,
  ADD COLUMN IF NOT EXISTS dietary text,
  ADD COLUMN IF NOT EXISTS description text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS badge text,
  ADD COLUMN IF NOT EXISTS featured boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0;

UPDATE public.menu_items
SET
  dietary = COALESCE(dietary, 'veg'),
  description = COALESCE(description, ''),
  featured = COALESCE(featured, false),
  sort_order = COALESCE(sort_order, 0);

CREATE INDEX IF NOT EXISTS idx_menu_items_sort_order
ON public.menu_items (sort_order);