import { Router } from 'express';
import { getSupabaseAdmin } from '../config/supabase.js';

const router = Router();

const DEFAULT_HOMEPAGE = {
  hero_title: 'BITE INTO THE VIBE.',
  hero_subtitle:
    'Artisan studio pizzas, sizzling momos, golden chicken popcorn, and chilled pours — crafted fresh to order at VIT-AP Main Gate.',
  hero_image_url:
    'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1400&q=85',
  hero_cta_text: 'Order Now',
  secondary_cta_text: 'Explore Menu',
  collection_location: 'VIT-AP Main Gate',
  estimated_collection_note: '',
  order_opens: '11:00 AM IST',
  order_before: '10:30 PM IST',
  orders_delivery_at: '11:00 AM – 11:00 PM IST at VIT-AP Main Gate',
};

router.get('/config', async (_req, res) => {
  try {
    const supabase = getSupabaseAdmin();
    const nowIso = new Date().toISOString();

    const [catRes, annRes, settingsRes] = await Promise.all([
      supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
      supabase
        .from('announcements')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false }),
      supabase.from('site_settings').select('key, value').eq('key', 'homepage').maybeSingle(),
    ]);

    const categories = catRes.error ? [] : catRes.data || [];

    const activeAnnouncements = (annRes.error ? [] : annRes.data || []).filter((a) => {
      if (a.starts_at && a.starts_at > nowIso) return false;
      if (a.expires_at && a.expires_at < nowIso) return false;
      return true;
    });

    const homepage =
      !settingsRes.error && settingsRes.data?.value
        ? { ...DEFAULT_HOMEPAGE, ...settingsRes.data.value }
        : DEFAULT_HOMEPAGE;

    return res.json({
      categories,
      announcements: activeAnnouncements,
      homepage,
    });
  } catch (err) {
    console.warn('[public/config] fallback used:', err.message);
    return res.json({
      categories: [],
      announcements: [],
      homepage: DEFAULT_HOMEPAGE,
    });
  }
});

export default router;
