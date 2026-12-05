import { Router } from 'express';
import { getSupabaseAdmin } from '../config/supabase.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const supabase = getSupabaseAdmin();

    // Select all columns safely so both pre- and post-004 schemas work
    const { data, error } = await supabase
      .from('menu_items')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error) throw error;

    const items = (data || [])
      .filter((item) => item.is_active !== false)
      .map((item) => ({
        ...item,
        image: item.image_url || item.image || '',
        is_available: item.available !== false,
        prep_time_minutes: item.prep_time_minutes || 10,
      }));

    return res.json({ items });
  } catch (err) {
    return next(err);
  }
});

export default router;
