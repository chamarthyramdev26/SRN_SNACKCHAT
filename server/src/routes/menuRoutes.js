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

    const allActive = (data || [])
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

    // Standalone extras are never shown as standalone menu items to customers;
    // they are returned separately in `extras` for pizza customization.
    const items = allActive.filter((item) => item.category !== 'extras');
    const extras = allActive.filter((item) => item.category === 'extras' && item.is_available);

    return res.json({ items, extras });
  } catch (err) {
    return next(err);
  }
});

export default router;
