-- ============================================================
-- SNACKCHAT ~SRN — Daily Reset & Sequence Restart (006)
-- 1. Automatic 12:00 AM IST reset via order_date = Asia/Kolkata date
-- 2. Manual OWNER reset for today's orders (preserves all records)
-- ============================================================

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS is_reset boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS reset_at timestamptz,
  ADD COLUMN IF NOT EXISTS reset_by text;

CREATE INDEX IF NOT EXISTS idx_orders_date_active
  ON public.orders (order_date, is_reset);

-- Replace strict unique(order_code) with partial unique index for active (non-reset) orders
-- so manual reset on the same day can restart sequence from 001 without deleting history.
DO $$
DECLARE
  v_con text;
BEGIN
  SELECT c.conname INTO v_con
  FROM pg_constraint c
  JOIN pg_class t ON c.conrelid = t.oid
  JOIN pg_namespace n ON t.relnamespace = n.oid
  WHERE n.nspname = 'public'
    AND t.relname = 'orders'
    AND c.contype = 'u'
    AND pg_get_constraintdef(c.oid) LIKE '%(order_code)%';

  IF v_con IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.orders DROP CONSTRAINT %I', v_con);
  END IF;
END $$;

DROP INDEX IF EXISTS public.orders_order_code_key;
CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_active_order_code
  ON public.orders (order_code)
  WHERE is_reset = false;

-- Update create_snackchat_order to count only active (is_reset = false) orders for today's sequence
CREATE OR REPLACE FUNCTION public.create_snackchat_order(
  p_customer_name text,
  p_mobile text,
  p_payment_method text DEFAULT 'PAY_AT_COLLECTION',
  p_items jsonb DEFAULT '[]'::jsonb,
  p_idempotency_key text DEFAULT NULL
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
        'created_at', v_existing.created_at,
        'items', v_result_items
      );
    END IF;
  ELSE
    v_idem_key := gen_random_uuid()::text;
  END IF;

  FOR v_item IN
    SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    v_quantity := COALESCE((v_item->>'quantity')::integer, 0);

    IF v_quantity < 1 OR v_quantity > 50 THEN
      RAISE EXCEPTION 'Invalid item quantity';
    END IF;

    SELECT id, name, price, available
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
  END LOOP;

  IF v_total < 1 OR v_total > 9999 THEN
    RAISE EXCEPTION 'Order total must be between 1 and 9999';
  END IF;

  -- Current Indian date (resets automatically at 12:00 AM IST)
  v_date := (now() AT TIME ZONE 'Asia/Kolkata')::date;
  v_day := to_char(v_date, 'DD');

  PERFORM pg_advisory_xact_lock(
    hashtext('snackchat-' || v_date::text)
  );

  SELECT COALESCE(MAX(daily_sequence), 0) + 1
  INTO v_sequence
  FROM public.orders
  WHERE order_date = v_date
    AND is_reset = false;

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
    idempotency_key,
    is_reset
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
    'PLACED',
    v_total,
    v_idem_key,
    false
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
    'order_status', 'PLACED',
    'total_amount', v_total,
    'created_at', now(),
    'items', v_result_items
  );
END;
$$;
