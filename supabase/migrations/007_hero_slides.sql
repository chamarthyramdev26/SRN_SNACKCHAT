-- ============================================================
-- SNACKCHAT ~SRN — Hero Slideshow Table & Seed (007)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.hero_slides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  headline text NOT NULL,
  description text NOT NULL DEFAULT '',
  image_url text NOT NULL,
  price_label text,
  cta_text text NOT NULL DEFAULT 'EXPLORE MENU',
  target_type text NOT NULL DEFAULT 'category' CHECK (target_type IN ('category', 'product', 'url')),
  target_value text NOT NULL DEFAULT 'all',
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_hero_slides_order
  ON public.hero_slides (is_active, sort_order);

ALTER TABLE public.hero_slides ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read active hero slides" ON public.hero_slides;
CREATE POLICY "Public can read active hero slides"
  ON public.hero_slides FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- Seed 5 initial food-focused slides only if table is empty
INSERT INTO public.hero_slides (headline, description, image_url, price_label, cta_text, target_type, target_value, sort_order, is_active)
SELECT * FROM (
  VALUES
    (
      'Crispy Chicken Popcorn',
      'Golden-crisp chicken morsels tossed in our signature herb-pepper and peri-peri spice.',
      'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=1600&q=85',
      'From ₹159',
      'EXPLORE MENU',
      'category',
      'popcorn-sides',
      1,
      true
    ),
    (
      'Pizza Studio',
      'Hand-stretched crusts loaded with molten mozzarella, smoky tandoori paneer & chicken.',
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1600&q=85',
      'From ₹159',
      'EXPLORE MENU',
      'category',
      'pizza-studio',
      2,
      true
    ),
    (
      'Momo Mania',
      '6 piping-hot steamed or golden-fried momos served with fiery red chutney & ketchup.',
      'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=1600&q=85',
      'From ₹109',
      'EXPLORE MENU',
      'category',
      'momo-mania',
      3,
      true
    ),
    (
      'Gourmet Burgers',
      'Toasted brioche stacked with buttermilk crispy chicken or garden-herb patties.',
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1600&q=85',
      'From ₹129',
      'EXPLORE MENU',
      'category',
      'burgers',
      4,
      true
    ),
    (
      'Chill Zone',
      'Crushed mint Virgin Mojito, slow-chilled Cold Coffee, and rich dark Chocolate pours.',
      'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=1600&q=85',
      'From ₹129',
      'EXPLORE MENU',
      'category',
      'chill-zone',
      5,
      true
    )
) AS v(headline, description, image_url, price_label, cta_text, target_type, target_value, sort_order, is_active)
WHERE NOT EXISTS (SELECT 1 FROM public.hero_slides LIMIT 1);
