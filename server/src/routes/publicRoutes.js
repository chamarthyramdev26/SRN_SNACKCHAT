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

const DEFAULT_HERO_SLIDES = [
  {
    id: 'default-popcorn',
    headline: 'Crispy Chicken Popcorn',
    description:
      'Golden-crisp chicken morsels tossed in our signature herb-pepper and peri-peri spice.',
    image_url:
      'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=1600&q=85',
    price_label: 'From ₹159',
    cta_text: 'EXPLORE MENU',
    target_type: 'category',
    target_value: 'popcorn-sides',
    sort_order: 1,
    is_active: true,
  },
  {
    id: 'default-pizza',
    headline: 'Pizza Studio',
    description:
      'Hand-stretched crusts loaded with molten mozzarella, smoky tandoori paneer & chicken.',
    image_url:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1600&q=85',
    price_label: 'From ₹159',
    cta_text: 'EXPLORE MENU',
    target_type: 'category',
    target_value: 'pizza-studio',
    sort_order: 2,
    is_active: true,
  },
  {
    id: 'default-momo',
    headline: 'Momo Mania',
    description:
      '6 piping-hot steamed or golden-fried momos served with fiery red chutney & ketchup.',
    image_url:
      'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=1600&q=85',
    price_label: 'From ₹109',
    cta_text: 'EXPLORE MENU',
    target_type: 'category',
    target_value: 'momo-mania',
    sort_order: 3,
    is_active: true,
  },
  {
    id: 'default-burgers',
    headline: 'Gourmet Burgers',
    description:
      'Toasted brioche stacked with buttermilk crispy chicken or garden-herb patties.',
    image_url:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1600&q=85',
    price_label: 'From ₹129',
    cta_text: 'EXPLORE MENU',
    target_type: 'category',
    target_value: 'burgers',
    sort_order: 4,
    is_active: true,
  },
  {
    id: 'default-chill',
    headline: 'Chill Zone',
    description:
      'Crushed mint Virgin Mojito, slow-chilled Cold Coffee, and rich dark Chocolate pours.',
    image_url:
      'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=1600&q=85',
    price_label: 'From ₹129',
    cta_text: 'EXPLORE MENU',
    target_type: 'category',
    target_value: 'chill-zone',
    sort_order: 5,
    is_active: true,
  },
];

router.get('/config', async (_req, res) => {
  try {
    const supabase = getSupabaseAdmin();
    const nowIso = new Date().toISOString();

    const [catRes, annRes, settingsRes, slidesRes] = await Promise.all([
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
      supabase
        .from('hero_slides')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
    ]);

    const categories = (catRes.error ? [] : catRes.data || []).filter(
      (c) => c.id !== 'extras'
    );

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
    const slides = slidesRes.error ? DEFAULT_HERO_SLIDES : slidesRes.data || [];

    return res.json({
      categories,
      announcements: activeAnnouncements,
      homepage,
      slides,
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
      slides: DEFAULT_HERO_SLIDES,
      schedule,
      storeConfig: schedule.config,
    });
  }
});

export default router;
