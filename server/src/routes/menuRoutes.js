import { Router } from 'express';
import { getSupabaseAdmin } from '../config/supabase.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from('menu_items')
      .select('id, name, category, subcategory, price, dietary, description, image_url, badge, featured, available, is_active, sort_order')
      .order('sort_order', { ascending: true });

    if (error) throw error;

    const items = (data || [])
      .filter((item) => item.is_active !== false)
      .map((item) => ({
        id: item.id,
        name: item.name,
        category: item.category,
        subcategory: item.subcategory,
        price: item.price,
        dietary: item.dietary,
        description: item.description,
        image: item.image_url || '',
        image_url: item.image_url || '',
        badge: item.badge,
        featured: item.featured,
        is_available: item.available !== false,
        available: item.available !== false,
        sort_order: item.sort_order,
      }));

    return res.json({ items });
  } catch (err) {
    return next(err);
  }
});

export default router;
