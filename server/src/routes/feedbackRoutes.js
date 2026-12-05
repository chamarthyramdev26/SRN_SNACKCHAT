import { Router } from 'express';
import { z } from 'zod';
import { getSupabaseAdmin } from '../config/supabase.js';
import { orderLimiter } from '../middleware/rateLimiters.js';

const router = Router();

const feedbackSchema = z.object({
  orderId: z.string().trim().regex(/^SC-\d{2}-\d{4}-\d{3,}$/, 'Invalid Order ID'),
  rating: z.number().int().min(1).max(5),
  foodQualityRating: z.number().int().min(1).max(5).optional(),
  orderingExperienceRating: z.number().int().min(1).max(5).optional(),
  review: z.string().trim().max(500).optional(),
});

router.post('/', orderLimiter, async (req, res, next) => {
  try {
    const parsed = feedbackSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid feedback submission.',
      });
    }

    const { orderId, rating, foodQualityRating, orderingExperienceRating, review } =
      parsed.data;
    const supabase = getSupabaseAdmin();

    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .select('id, order_code')
      .eq('order_code', orderId)
      .single();

    if (orderErr || !order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    // Try with upgraded columns first; fall back cleanly if 004 migration is pending
    let insertPayload = {
      order_id: order.id,
      order_code: order.order_code,
      rating,
      food_quality_rating: foodQualityRating || null,
      ordering_experience_rating: orderingExperienceRating || null,
      review: review ? review.trim() : null,
    };

    let { error: insertErr } = await supabase.from('feedback').insert(insertPayload);

    if (insertErr && /column .* does not exist/i.test(insertErr.message || '')) {
      ({ error: insertErr } = await supabase.from('feedback').insert({
        order_id: order.id,
        rating,
        review: review ? review.trim() : null,
      }));
    }

    if (insertErr) {
      if (insertErr.code === '23505') {
        return res.status(409).json({ error: 'Feedback already submitted for this order.' });
      }
      console.error('[feedback] insert failed:', insertErr.message);
      throw insertErr;
    }

    return res.status(201).json({ message: 'Thank you for your feedback!' });
  } catch (err) {
    return next(err);
  }
});

export default router;
