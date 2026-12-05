import crypto from 'crypto';
import { Router } from 'express';
import { z } from 'zod';
import { getSupabaseAdmin } from '../config/supabase.js';
import { orderLimiter, lookupLimiter } from '../middleware/rateLimiters.js';
import { DEFAULT_STORE_CONFIG, evaluateSchedule } from '../utils/schedule.js';

const router = Router();

const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, 'Customer name is required').max(80),
  mobile: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  items: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(80),
        quantity: z.number().int().min(1).max(50),
        extras: z.array(z.string().trim().min(1).max(80)).max(10).optional(),
      })
    )
    .min(1, 'At least one item is required')
    .max(30),
  idempotencyKey: z.string().trim().max(120).optional(),
});

async function getLiveSchedule(supabase) {
  const { data } = await supabase
    .from('site_settings')
    .select('value')
    .eq('key', 'store_config')
    .maybeSingle();
  return evaluateSchedule(data?.value || DEFAULT_STORE_CONFIG);
}

router.post('/', orderLimiter, async (req, res, next) => {
  try {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid order payload.',
      });
    }

    const { customerName, mobile, items, idempotencyKey } = parsed.data;
    const safeIdempotencyKey =
      idempotencyKey && idempotencyKey.trim().length > 0
        ? idempotencyKey.trim()
        : crypto.randomUUID();

    const supabase = getSupabaseAdmin();

    // Server-side IST schedule validation (never trust client clock)
    const schedule = await getLiveSchedule(supabase);
    if (!schedule.isOpen) {
      return res.status(403).json({
        error: schedule.statusBanner,
        scheduleState: schedule.state,
      });
    }

    let { data, error } = await supabase.rpc('create_snackchat_order', {
      p_customer_name: customerName,
      p_mobile: mobile,
      p_payment_method: 'PAY_AT_COLLECTION',
      p_items: items,
      p_idempotency_key: safeIdempotencyKey,
    });

    if (error && /Invalid payment method/i.test(error.message || '')) {
      ({ data, error } = await supabase.rpc('create_snackchat_order', {
        p_customer_name: customerName,
        p_mobile: mobile,
        p_payment_method: 'Cash',
        p_items: items,
        p_idempotency_key: safeIdempotencyKey,
      }));
    }

    if (error) {
      console.error('[orders] create_snackchat_order failed:', {
        code: error.code,
        message: error.message,
        itemCount: items.length,
      });
      return res.status(400).json({ error: error.message || 'Unable to create order.' });
    }

    // Snapshot delivery window & contact phone onto the order row for historical receipt integrity
    if (data?.id) {
      await supabase
        .from('orders')
        .update({
          delivery_window_snapshot: schedule.deliveryWindow,
          contact_phone_snapshot: schedule.contactPhone,
        })
        .eq('id', data.id)
        .then(() => {})
        .catch(() => {});
    }

    const responseOrder = {
      id: data.id,
      order_id: data.order_id || data.order_code,
      order_code: data.order_code || data.order_id,
      customer_name: data.customer_name,
      mobile: data.mobile,
      collection_location: data.collection_location || 'VIT-AP Main Gate',
      payment_method: 'PAY_AT_COLLECTION',
      payment_status: data.payment_status || 'PENDING',
      order_status: data.order_status || 'PENDING',
      total_amount: data.total_amount,
      delivery_window: schedule.deliveryWindow,
      contact_phone: schedule.contactPhone,
      created_at: data.created_at,
      items: data.items || [],
    };

    return res.status(201).json({ order: responseOrder });
  } catch (err) {
    console.error('[orders] unexpected error during order creation:', err.message);
    return next(err);
  }
});

router.get('/lookup', lookupLimiter, async (req, res, next) => {
  try {
    const mobile = String(req.query.mobile || '').replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return res
        .status(400)
        .json({ error: 'Please enter a valid 10-digit mobile number.' });
    }

    const supabase = getSupabaseAdmin();
    const schedule = await getLiveSchedule(supabase);

    let { data: orders, error } = await supabase
      .from('orders')
      .select(
        'id, order_code, customer_name, customer_mobile, payment_method, payment_status, order_status, total_amount, delivery_window_snapshot, contact_phone_snapshot, created_at, order_items(menu_item_id, item_name, unit_price, quantity, line_total)'
      )
      .eq('customer_mobile', mobile)
      .order('created_at', { ascending: false })
      .limit(20);

    if (error && /column .* does not exist/i.test(error.message || '')) {
      ({ data: orders, error } = await supabase
        .from('orders')
        .select(
          'id, order_code, customer_name, customer_mobile, payment_method, payment_status, order_status, total_amount, created_at, order_items(menu_item_id, item_name, unit_price, quantity, line_total)'
        )
        .eq('customer_mobile', mobile)
        .order('created_at', { ascending: false })
        .limit(20));
    }

    if (error) {
      console.error('[orders] lookup failed:', error.message);
      throw error;
    }

    const sanitized = (orders || []).map((o) => ({
      order_id: o.order_code,
      order_code: o.order_code,
      customer_name: o.customer_name,
      mobile: o.customer_mobile,
      collection_location: 'VIT-AP Main Gate',
      payment_method: o.payment_method,
      payment_status: o.payment_status,
      order_status: o.order_status,
      total_amount: o.total_amount,
      delivery_window: o.delivery_window_snapshot || schedule.deliveryWindow,
      contact_phone: o.contact_phone_snapshot || schedule.contactPhone,
      created_at: o.created_at,
      items: o.order_items || [],
    }));

    return res.json({ orders: sanitized });
  } catch (err) {
    return next(err);
  }
});

export default router;
