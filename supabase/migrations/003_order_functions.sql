-- ============================================================
-- SNACKCHAT ~SRN
-- Atomic order creation
-- Order format: SC-DD-AAAA-NNN
-- ============================================================

CREATE OR REPLACE FUNCTION public.create_snackchat_order(
  p_customer_name text,
  p_mobile text,
  p_payment_method text,
  p_items jsonb,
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
  v_result_items jsonb := '[]'::jsonb;
BEGIN
  -- Validate customer
  IF length(trim(coalesce(p_customer_name, ''))) < 2 THEN
    RAISE EXCEPTION 'Enter a valid customer name';
  END IF;

  IF p_mobile IS NULL OR p_mobile !~ '^[6-9][0-9]{9}$' THEN
    RAISE EXCEPTION 'Enter a valid 10-digit mobile number';
  END IF;

  IF p_payment_method NOT IN ('UPI', 'Cash') THEN
    RAISE EXCEPTION 'Invalid payment method';
  END IF;

  IF p_items IS NULL
     OR jsonb_typeof(p_items) <> 'array'
     OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Order must contain at least one item';
  END IF;

  -- Return existing order for a repeated request
  IF NULLIF(trim(coalesce(p_idempotency_key, '')), '') IS NOT NULL THEN
    SELECT *
    INTO v_existing
    FROM public.orders
    WHERE idempotency_key = trim(p_idempotency_key);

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
        'collection_location', 'VIT-AP Main Gate',
        'payment_method', v_existing.payment_method,
        'payment_status', v_existing.payment_status,
        'total_amount', v_existing.total_amount,
        'created_at', v_existing.created_at,
        'items', v_result_items
      );
    END IF;
  END IF;

  -- Validate products and calculate prices on the server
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

  -- Current Indian date
  v_date := (now() AT TIME ZONE 'Asia/Kolkata')::date;
  v_day := to_char(v_date, 'DD');

  -- Prevent simultaneous requests from sharing a sequence
  PERFORM pg_advisory_xact_lock(
    hashtext('snackchat-' || v_date::text)
  );

  -- Generate next sequence from existing orders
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

  -- Save order
  INSERT INTO public.orders (
    order_code,
    order_date,
    daily_sequence,
    customer_name,
    customer_mobile,
    payment_method,
    payment_status,
    order_status,
    total_amount,
    idempotency_key
  )
  VALUES (
    v_order_code,
    v_date,
    v_sequence,
    trim(p_customer_name),
    trim(p_mobile),
    p_payment_method,
    'PENDING',
    'PENDING',
    v_total,
    NULLIF(trim(coalesce(p_idempotency_key, '')), '')
  )
  RETURNING id INTO v_order_uuid;

  -- Save individual order items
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
    'payment_method', p_payment_method,
    'payment_status', 'PENDING',
    'total_amount', v_total,
    'created_at', now(),
    'items', v_result_items
  );
END;
$$;