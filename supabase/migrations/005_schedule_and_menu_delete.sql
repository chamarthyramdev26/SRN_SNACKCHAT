-- ============================================================
-- SNACKCHAT ~SRN — Upgrade Migration 005
-- 1. Preserve historical order_items when a menu item is deleted
-- 2. Add delivery_window_snapshot & contact_phone_snapshot to orders
-- 3. Seed store_schedule & contact settings in site_settings
-- ============================================================

-- 1. Safe FK on order_items so permanent menu deletion preserves historical orders
ALTER TABLE public.order_items
  ALTER COLUMN menu_item_id DROP NOT NULL;

ALTER TABLE public.order_items
  DROP CONSTRAINT IF EXISTS order_items_menu_item_id_fkey;

ALTER TABLE public.order_items
  ADD CONSTRAINT order_items_menu_item_id_fkey
  FOREIGN KEY (menu_item_id)
  REFERENCES public.menu_items(id)
  ON DELETE SET NULL;

-- 2. Order schedule & contact snapshot columns (historical receipts never drift)
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS delivery_window_snapshot text,
  ADD COLUMN IF NOT EXISTS contact_phone_snapshot text;

-- 3. Store schedule & contact settings
INSERT INTO public.site_settings (key, value)
VALUES (
  'store_config',
  '{
    "contact_phone": "7032593577",
    "ordering_enabled": true,
    "order_start_time": "16:00",
    "advance_order_deadline": "15:30",
    "ordering_close_time": "22:30",
    "delivery_window_start": "17:00",
    "delivery_window_end": "18:00"
  }'::jsonb
)
ON CONFLICT (key) DO NOTHING;
