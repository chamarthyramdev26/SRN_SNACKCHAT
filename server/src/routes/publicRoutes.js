import { Router } from 'express';
import { getSupabaseAdmin } from '../config/supabase.js';
import { DEFAULT_STORE_CONFIG, evaluateSchedule } from '../utils/schedule.js';

const router = Router();

const DEFAULT_HOMEPAGE = {
  hero_title: 'Freshly Crafted Campus Cravings',
  hero_subtitle:
    'Artisan pizzas, sizzling momos, crispy chicken popcorn, and chilled pours — prepared fresh for VIT-AP Main Gate.',
  hero_image_url:
    'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1400&q=85',
  collection_location: 'VIT-AP Main Gate',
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
      supabase.from('site_settings').select('key, value').in('key', ['homepage', 'store_config']),
    ]);

    const categories = catRes.error ? [] : catRes.data || [];

    const activeAnnouncements = (annRes.error ? [] : annRes.data || []).filter((a) => {
      if (a.starts_at && a.starts_at > nowIso) return false;
      if (a.expires_at && a.expires_at < nowIso) return false;
      return true;
    });

    const settingsMap = Object.fromEntries(
      (!settingsRes.error ? settingsRes.data || [] : []).map((r) => [r.key, r.value])
    );

    const homepage = settingsMap.homepage
      ? { ...DEFAULT_HOMEPAGE, ...settingsMap.homepage }
      : DEFAULT_HOMEPAGE;

    const schedule = evaluateSchedule(settingsMap.store_config || DEFAULT_STORE_CONFIG);

    return res.json({
      categories,
      announcements: activeAnnouncements,
      homepage,
      schedule,
      storeConfig: schedule.config,
    });
  } catch (err) {
    console.warn('[public/config] fallback used:', err.message);
    const schedule = evaluateSchedule(DEFAULT_STORE_CONFIG);
    return res.json({
      categories: [],
      announcements: [],
      homepage: DEFAULT_HOMEPAGE,
      schedule,
      storeConfig: schedule.config,
    });
  }
});

export default router;
