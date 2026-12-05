-- ============================================================
-- SNACKCHAT ~SRN — Pizza Extras Integration & Clean Schedule (008)
-- 1. Add extras jsonb snapshot column on order_items
-- 2. Update create_snackchat_order to validate pizza + extras server-side
-- 3. Remove advance_order_deadline from store_config cleanly
-- ============================================================

ALTER TABLE public.order_items
  ADD COLUMN IF NOT EXISTS extras jsonb NOT NULL DEFAULT '[]'::jsonb;

-- Cleanly strip advance_order_deadline from existing store_config if present
UPDATE public.site_settings
SET value = value - 'advance_order_deadline',
    updated_at = now()
WHERE key = 'store_config'
  AND value ? 'advance_order_deadline';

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
  v_extra record;
  v_extra_id text;
  v_quantity integer;
  v_unit_price integer;
  v_extras_sum integer;
  v_line_total integer;
  v_extras_json jsonb;
  v_extras_names text[];
  v_display_name text;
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
            'line_total', oi.line_total,
            'extras', COALESCE(oi.extras, '[]'::jsonb)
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

  -- First pass: validate all items & extras and compute total server-side
  FOR v_item IN
    SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    v_quantity := COALESCE((v_item->>'quantity')::integer, 0);
    IF v_quantity < 1 OR v_quantity > 50 THEN
      RAISE EXCEPTION 'Invalid item quantity';
    END IF;

    SELECT id, name, category, price, available
    INTO v_menu
    FROM public.menu_items
    WHERE id = v_item->>'id';

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Menu item not found: %', v_item->>'id';
    END IF;

    IF NOT v_menu.available THEN
      RAISE EXCEPTION 'Menu item unavailable: %', v_menu.name;
    END IF;

    v_extras_sum := 0;
    IF v_item ? 'extras' AND jsonb_typeof(v_item->'extras') = 'array' AND jsonb_array_length(v_item->'extras') > 0 THEN
      IF v_menu.category <> 'pizza-studio' THEN
        RAISE EXCEPTION 'Extras can only be added to pizzas';
      END IF;

      FOR v_extra_id IN
        SELECT jsonb_array_elements_text(v_item->'extras')
      LOOP
        SELECT id, name, price, available
        INTO v_extra
        FROM public.menu_items
        WHERE id = v_extra_id AND category = 'extras';

        IF NOT FOUND THEN
          RAISE EXCEPTION 'Extra not found: %', v_extra_id;
        END IF;

        IF NOT v_extra.available THEN
          RAISE EXCEPTION 'Extra unavailable: %', v_extra.name;
        END IF;

        v_extras_sum := v_extras_sum + v_extra.price;
      END LOOP;
    END IF;

    v_total := v_total + ((v_menu.price + v_extras_sum) * v_quantity);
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

  -- Second pass: insert order_items with full extra snapshot
  FOR v_item IN
    SELECT value FROM jsonb_array_elements(p_items)
  LOOP
    v_quantity := (v_item->>'quantity')::integer;
    SELECT id, name, price INTO v_menu FROM public.menu_items WHERE id = v_item->>'id';

    v_extras_sum := 0;
    v_extras_json := '[]'::jsonb;
    v_extras_names := ARRAY[]::text[];

    IF v_item ? 'extras' AND jsonb_typeof(v_item->'extras') = 'array' THEN
      FOR v_extra_id IN
        SELECT jsonb_array_elements_text(v_item->'extras')
      LOOP
        SELECT id, name, price INTO v_extra
        FROM public.menu_items
        WHERE id = v_extra_id AND category = 'extras';

        v_extras_sum := v_extras_sum + v_extra.price;
        v_extras_names := array_append(v_extras_names, v_extra.name);
        v_extras_json := v_extras_json || jsonb_build_array(
          jsonb_build_object(
            'id', v_extra.id,
            'name', v_extra.name,
            'price', v_extra.price
          )
        );
      END LOOP;
    END IF;

    v_unit_price := v_menu.price + v_extras_sum;
    v_line_total := v_unit_price * v_quantity;
    v_display_name := CASE
      WHEN array_length(v_extras_names, 1) > 0 THEN
        v_menu.name || ' (+ ' || array_to_string(v_extras_names, ', ') || ')'
      ELSE
        v_menu.name
    END;

    INSERT INTO public.order_items (
      order_id,
      menu_item_id,
      item_name,
      unit_price,
      quantity,
      line_total,
      extras
    )
    VALUES (
      v_order_uuid,
      v_menu.id,
      v_display_name,
      v_unit_price,
      v_quantity,
      v_line_total,
      v_extras_json
    );

    v_result_items := v_result_items || jsonb_build_array(
      jsonb_build_object(
        'menu_item_id', v_menu.id,
        'item_name', v_display_name,
        'base_price', v_menu.price,
        'unit_price', v_unit_price,
        'quantity', v_quantity,
        'line_total', v_line_total,
        'extras', v_extras_json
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
