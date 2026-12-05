-- ============================================================
-- SNACKCHAT ~SRN — Safe Incremental Upgrade Migration (004)
-- Preserves all existing tables, orders, menu items & history.
-- ============================================================

-- 1. Menu Items: individual preparation time & active flag
ALTER TABLE public.menu_items
  ADD COLUMN IF NOT EXISTS prep_time_minutes integer NOT NULL DEFAULT 10,
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;

-- Set sensible initial per-category prep times where still at default
UPDATE public.menu_items
SET prep_time_minutes = CASE
  WHEN category = 'chill-zone' THEN 5
  WHEN category = 'extras' THEN 3
  WHEN category = 'popcorn-sides' THEN 8
  WHEN category = 'burgers' THEN 10
  WHEN category = 'wraps' THEN 10
  WHEN category = 'momo-mania' THEN 12
  WHEN category = 'pizza-studio' THEN 15
  ELSE 10
END
WHERE prep_time_minutes = 10;

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS public.categories (
  id text PRIMARY KEY,
  name text NOT NULL,
  subtitle text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.categories (id, name, subtitle, description, image_url, sort_order, is_active)
VALUES
  ('popcorn-sides', 'Popcorn & Sides', 'Crisp, seasoned & shareable', 'Golden-crisp chicken popcorn and house-whipped dips.', 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=900&q=85', 1, true),
  ('burgers', 'Burgers', 'Brioche-stacked & bold', 'Toasted brioche buns layered with crisp patties and house sauces.', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85', 2, true),
  ('wraps', 'Wraps', 'Warm-pressed & saucy', 'Crispy fillings and zesty dressings rolled in warm tortillas.', 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=900&q=85', 3, true),
  ('pizza-studio', 'Pizza Studio', 'Hand-stretched & molten', 'Artisanal crusts with rich sauces, smoky toppings & molten mozzarella.', 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=85', 4, true),
  ('momo-mania', 'Momo Mania', '6 pcs with momo chutney & ketchup', 'Steamed and fried dumplings served piping hot with fiery chutney.', 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=900&q=85', 5, true),
  ('extras', 'Extras & Add-ons', 'Elevate every plate', 'Cheese bursts and extra protein add-ons crafted to customize.', 'https://images.unsplash.com/photo-1528137871618-79d2761e3fd5?auto=format&fit=crop&w=900&q=85', 6, true),
  ('chill-zone', 'Chill Zone', 'Crafted cold pours', 'Refreshing mojitos, cold coffee, and decadent chocolate pours.', 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=85', 7, true)
ON CONFLICT (id) DO NOTHING;

-- 3. Orders: additive columns & payment-at-collection support
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS collection_location text NOT NULL DEFAULT 'VIT-AP Main Gate',
  ADD COLUMN IF NOT EXISTS estimated_prep_minutes integer,
  ADD COLUMN IF NOT EXISTS paid_at timestamptz,
  ADD COLUMN IF NOT EXISTS paid_verified_by text;

ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_payment_method_check;
ALTER TABLE public.orders
  ADD CONSTRAINT orders_payment_method_check
  CHECK (payment_method IN ('PAY_AT_COLLECTION', 'UPI', 'Cash'));

ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_order_status_check;
ALTER TABLE public.orders
  ADD CONSTRAINT orders_order_status_check
  CHECK (order_status IN ('PENDING', 'PLACED', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED'));

-- 4. Updated Atomic Order Creation Function (fixes NULL idempotency_key + prep time calc)
CREATE OR REPLACE FUNCTION public.create_snackchat_order(
  p_customer_name text,
  p_mobile text,
  p_payment_method text DEFAULT 'PAY_AT_COLLECTION',
  p_items jsonb DEFAULT '[]'::jsonb,
  p_idempotency_key text DEFAULT NULL::text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing record;
  v_date date;
  v_day text;
  v_sequence integer;
  v_total integer := 0;
  v_total_qty integer := 0;
  v_max_prep integer := 10;
  v_est_prep integer := 10;
  v_order_code text;
  v_order_uuid uuid;
  v_item jsonb;
  v_menu record;
  v_quantity integer;
  v_line_total integer;
  v_payment_method text;
  v_idem_key text;
  v_result_items jsonb := '[]'::jsonb;
BEGIN
  IF length(trim(coalesce(p_customer_name, ''))) < 2 THEN
    RAISE EXCEPTION 'Enter a valid customer name';
  END IF;

  IF p_mobile IS NULL OR p_mobile !~ '^[6-9][0-9]{9}$' THEN
    RAISE EXCEPTION 'Enter a valid 10-digit mobile number';
  END IF;

  v_payment_method := COALESCE(NULLIF(trim(coalesce(p_payment_method, '')), ''), 'PAY_AT_COLLECTION');
  IF v_payment_method NOT IN ('PAY_AT_COLLECTION', 'UPI', 'Cash') THEN
    v_payment_method := 'PAY_AT_COLLECTION';
  END IF;

  IF p_items IS NULL
     OR jsonb_typeof(p_items) <> 'array'
     OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Order must contain at least one item';
  END IF;

  v_idem_key := NULLIF(trim(coalesce(p_idempotency_key, '')), '');

  -- Idempotency check
  IF v_idem_key IS NOT NULL THEN
    SELECT *
    INTO v_existing
    FROM public.orders
    WHERE idempotency_key = v_idem_key;

    IF FOUND THEN
      SELECT COALESCE(
        jsonb_agg(
          jsonb_build_object(
            'menu_item_id', oi.menu_item_id,
            'item_name', oi.item_name,
            'unit_price', oi.unit_price,
            'quantity', oi.quantity,
            'line_total', oi.line_total
          )
        ),
        '[]'::jsonb
      )
      INTO v_result_items
      FROM public.order_items oi
      WHERE oi.order_id = v_existing.id;

      RETURN jsonb_build_object(
        'id', v_existing.id,
        'order_id', v_existing.order_code,
        'order_code', v_existing.order_code,
        'customer_name', v_existing.customer_name,
        'mobile', v_existing.customer_mobile,
        'collection_location', COALESCE(v_existing.collection_location, 'VIT-AP Main Gate'),
        'payment_method', v_existing.payment_method,
        'payment_status', v_existing.payment_status,
        'order_status', v_existing.order_status,
        'total_amount', v_existing.total_amount,
        'estimated_prep_minutes', v_existing.estimated_prep_minutes,
        'created_at', v_existing.created_at,
        'items', v_result_items
      );
    END IF;
  ELSE
    v_idem_key := gen_random_uuid()::text;
  END IF;

  v_max_prep := 0;

  -- Server-side price & availability validation
  FOR v_item IN
    SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    v_quantity := COALESCE((v_item->>'quantity')::integer, 0);

    IF v_quantity < 1 OR v_quantity > 50 THEN
      RAISE EXCEPTION 'Invalid item quantity';
    END IF;

    SELECT id, name, price, available, COALESCE(prep_time_minutes, 10) AS prep_time_minutes
    INTO v_menu
    FROM public.menu_items
    WHERE id = v_item->>'id';

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Menu item not found: %', v_item->>'id';
    END IF;

    IF NOT v_menu.available THEN
      RAISE EXCEPTION 'Menu item unavailable: %', v_menu.name;
    END IF;

    v_total := v_total + (v_menu.price * v_quantity);
    v_total_qty := v_total_qty + v_quantity;
    IF v_menu.prep_time_minutes > v_max_prep THEN
      v_max_prep := v_menu.prep_time_minutes;
    END IF;
  END LOOP;

  IF v_total < 1 OR v_total > 9999 THEN
    RAISE EXCEPTION 'Order total must be between 1 and 9999';
  END IF;

  -- Parallel kitchen preparation estimate: slowest item + 2 mins per extra item (capped at 45 mins)
  v_est_prep := LEAST(GREATEST(v_max_prep, 5) + GREATEST(v_total_qty - 1, 0) * 2, 45);

  -- Current Indian date (IST)
  v_date := (now() AT TIME ZONE 'Asia/Kolkata')::date;
  v_day := to_char(v_date, 'DD');

  -- Atomic daily sequence lock
  PERFORM pg_advisory_xact_lock(
    hashtext('snackchat-' || v_date::text)
  );

  SELECT COALESCE(MAX(daily_sequence), 0) + 1
  INTO v_sequence
  FROM public.orders
  WHERE order_date = v_date;

  v_order_code := format(
    'SC-%s-%s-%s',
    v_day,
    lpad(v_total::text, 4, '0'),
    lpad(v_sequence::text, 3, '0')
  );

  INSERT INTO public.orders (
    order_code,
    order_date,
    daily_sequence,
    customer_name,
    customer_mobile,
    collection_location,
    payment_method,
    payment_status,
    order_status,
    total_amount,
    estimated_prep_minutes,
    idempotency_key
  )
  VALUES (
    v_order_code,
    v_date,
    v_sequence,
    trim(p_customer_name),
    trim(p_mobile),
    'VIT-AP Main Gate',
    v_payment_method,
    'PENDING',
    'PENDING',
    v_total,
    v_est_prep,
    v_idem_key
  )
  RETURNING id INTO v_order_uuid;

  FOR v_item IN
    SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    v_quantity := (v_item->>'quantity')::integer;

    SELECT id, name, price
    INTO v_menu
    FROM public.menu_items
    WHERE id = v_item->>'id';

    v_line_total := v_menu.price * v_quantity;

    INSERT INTO public.order_items (
      order_id,
      menu_item_id,
      item_name,
      unit_price,
      quantity,
      line_total
    )
    VALUES (
      v_order_uuid,
      v_menu.id,
      v_menu.name,
      v_menu.price,
      v_quantity,
      v_line_total
    );

    v_result_items := v_result_items || jsonb_build_array(
      jsonb_build_object(
        'menu_item_id', v_menu.id,
        'item_name', v_menu.name,
        'unit_price', v_menu.price,
        'quantity', v_quantity,
        'line_total', v_line_total
      )
    );
  END LOOP;

  RETURN jsonb_build_object(
    'id', v_order_uuid,
    'order_id', v_order_code,
    'order_code', v_order_code,
    'customer_name', trim(p_customer_name),
    'mobile', trim(p_mobile),
    'collection_location', 'VIT-AP Main Gate',
    'payment_method', v_payment_method,
    'payment_status', 'PENDING',
    'order_status', 'PENDING',
    'total_amount', v_total,
    'estimated_prep_minutes', v_est_prep,
    'created_at', now(),
    'items', v_result_items
  );
END;
$$;

-- 5. Feedback: additive columns for food quality & ordering experience
ALTER TABLE public.feedback
  ADD COLUMN IF NOT EXISTS order_code text,
  ADD COLUMN IF NOT EXISTS food_quality_rating integer CHECK (food_quality_rating BETWEEN 1 AND 5),
  ADD COLUMN IF NOT EXISTS ordering_experience_rating integer CHECK (ordering_experience_rating BETWEEN 1 AND 5);

-- 6. Announcements & Offers
CREATE TABLE IF NOT EXISTS public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  offer_details text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  cta_text text NOT NULL DEFAULT 'Explore Offer',
  linked_product_id text,
  linked_url text,
  show_as_popup boolean NOT NULL DEFAULT false,
  show_in_ticker boolean NOT NULL DEFAULT true,
  is_active boolean NOT NULL DEFAULT true,
  starts_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 7. Site & Homepage Settings
CREATE TABLE IF NOT EXISTS public.site_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.site_settings (key, value)
VALUES (
  'homepage',
  '{
    "hero_title": "BITE INTO THE VIBE.",
    "hero_subtitle": "Artisan studio pizzas, sizzling momos, golden chicken popcorn, and chilled pours — crafted fresh to order at VIT-AP Main Gate.",
    "hero_image_url": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1400&q=85",
    "hero_cta_text": "Order Now",
    "secondary_cta_text": "Explore Menu",
    "collection_location": "VIT-AP Main Gate",
    "estimated_collection_note": ""
  }'::jsonb
)
ON CONFLICT (key) DO NOTHING;

-- 8. Multi-Admin Accounts with One Primary OWNER
CREATE TABLE IF NOT EXISTS public.admin_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  role text NOT NULL DEFAULT 'ADMIN' CHECK (role IN ('OWNER', 'ADMIN')),
  permissions jsonb NOT NULL DEFAULT '{"dashboard":true,"orders":true,"menu":false,"categories":false,"homepage":false,"announcements":false,"feedback":true,"settings":false}'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_single_owner_account
  ON public.admin_accounts (role)
  WHERE role = 'OWNER';

-- 9. Admin Activity Logs
CREATE TABLE IF NOT EXISTS public.admin_activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_username text NOT NULL,
  action text NOT NULL,
  target_type text,
  target_id text,
  details jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 10. Row Level Security on new tables
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read active categories" ON public.categories;
CREATE POLICY "Public can read active categories"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

DROP POLICY IF EXISTS "Public can read active announcements" ON public.announcements;
CREATE POLICY "Public can read active announcements"
  ON public.announcements FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

DROP POLICY IF EXISTS "Public can read site settings" ON public.site_settings;
CREATE POLICY "Public can read site settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (true);
