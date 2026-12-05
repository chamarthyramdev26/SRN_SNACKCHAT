import crypto from 'crypto';
import { Router } from 'express';
import { z } from 'zod';
import { getSupabaseAdmin } from '../config/supabase.js';
import { env } from '../config/env.js';
import { orderLimiter, lookupLimiter } from '../middleware/rateLimiters.js';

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
      })
    )
    .min(1, 'At least one item is required')
    .max(30),
  idempotencyKey: z.string().trim().max(120).optional(),
});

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

    // Primary call using PAY_AT_COLLECTION (with safe fallback if 004 migration is pending)
    let { data, error } = await supabase.rpc('create_snackchat_order', {
      p_customer_name: customerName,
      p_mobile: mobile,
      p_payment_method: 'PAY_AT_COLLECTION',
      p_items: items,
      p_idempotency_key: safeIdempotencyKey,
    });

    if (error && /Invalid payment method/i.test(error.message || '')) {
      console.warn(
        '[orders] DB function expects legacy payment_method; please run 004_upgrade_platform.sql. Retrying with Cash.'
      );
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

    const estPrep = data?.estimated_prep_minutes
      ? `${data.estimated_prep_minutes} mins`
      : env.estimatedCollectionTime || null;

    const responseOrder = {
      ...data,
      order_id: data.order_id || data.order_code,
      order_code: data.order_code || data.order_id,
      collection_location: data.collection_location || 'VIT-AP Main Gate',
      payment_method: 'PAY_AT_COLLECTION',
      payment_status: data.payment_status || 'PENDING',
      estimated_collection_time: estPrep,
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
    const { data: orders, error } = await supabase
      .from('orders')
      .select(
        'id, order_code, customer_name, customer_mobile, payment_method, payment_status, order_status, total_amount, created_at, order_items(menu_item_id, item_name, unit_price, quantity, line_total)'
      )
      .eq('customer_mobile', mobile)
      .order('created_at', { ascending: false })
      .limit(20);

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
      created_at: o.created_at,
      items: o.order_items || [],
    }));

    return res.json({ orders: sanitized });
  } catch (err) {
    return next(err);
  }
});

export default router;
