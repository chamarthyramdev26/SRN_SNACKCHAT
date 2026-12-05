import crypto from 'crypto';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { getSupabaseAdmin } from '../config/supabase.js';
import { env } from '../config/env.js';
import { authLimiter } from '../middleware/rateLimiters.js';
import {
  requireAdminAuth,
  requirePermission,
  requireOwner,
} from '../middleware/adminAuth.js';
import { DEFAULT_STORE_CONFIG, evaluateSchedule } from '../utils/schedule.js';

const router = Router();

const loginSchema = z.object({
  username: z.string().trim().min(2).max(60),
  password: z.string().min(6).max(120),
});

async function logAdminActivity(
  supabase,
  adminUsername,
  action,
  targetType,
  targetId,
  details = null
) {
  try {
    await supabase.from('admin_activity_logs').insert({
      admin_username: adminUsername,
      action,
      target_type: targetType,
      target_id: targetId ? String(targetId) : null,
      details,
    });
  } catch (err) {
    console.warn('[admin] activity log skipped:', err.message);
  }
}

function hasSection(admin, key) {
  return admin.role === 'OWNER' || Boolean(admin.permissions?.[key]);
}

router.post('/login', authLimiter, async (req, res, next) => {
  try {
    if (!env.adminJwtSecret || env.adminJwtSecret.length < 32) {
      return res.status(503).json({ error: 'ADMIN_JWT_SECRET is not configured.' });
    }

    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    const { username, password } = parsed.data;
    const supabase = getSupabaseAdmin();

    const { data: adminAccount, error } = await supabase
      .from('admin_accounts')
      .select('id, username, password_hash, role, permissions, is_active')
      .eq('username', username)
      .single();

    if (error || !adminAccount || !adminAccount.is_active) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const valid = await bcrypt.compare(password, adminAccount.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const token = jwt.sign(
      { sub: adminAccount.id, username: adminAccount.username, role: adminAccount.role },
      env.adminJwtSecret,
      { expiresIn: '12h' }
    );

    await logAdminActivity(
      supabase,
      adminAccount.username,
      'ADMIN_LOGIN',
      'admin_account',
      adminAccount.id
    );

    return res.json({
      token,
      admin: {
        username: adminAccount.username,
        role: adminAccount.role,
        permissions:
          adminAccount.role === 'OWNER'
            ? {
                dashboard: true,
                orders: true,
                menu: true,
                categories: true,
                homepage: true,
                announcements: true,
                feedback: true,
                settings: true,
              }
            : adminAccount.permissions || {},
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/dashboard', requireAdminAuth, async (req, res, next) => {
  try {
    const supabase = getSupabaseAdmin();
    const admin = req.admin;

    const q = String(req.query.q || '').trim();
    const paymentStatus = String(req.query.paymentStatus || '').trim();
    const orderStatus = String(req.query.orderStatus || '').trim();
    const filterDate = String(req.query.date || '').trim();

    const includeReset = String(req.query.includeReset || '') === 'true';

    let ordersQuery = supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false })
      .limit(200);

    if (!includeReset) {
      ordersQuery = ordersQuery.eq('is_reset', false);
    }

    if (paymentStatus === 'PENDING' || paymentStatus === 'PAID') {
      ordersQuery = ordersQuery.eq('payment_status', paymentStatus);
    }
    if (orderStatus) {
      ordersQuery = ordersQuery.eq('order_status', orderStatus);
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(filterDate)) {
      ordersQuery = ordersQuery.eq('order_date', filterDate);
    }
    if (q) {
      const safe = q.replace(/[%_,()]/g, '');
      ordersQuery = ordersQuery.or(
        `order_code.ilike.%${safe}%,customer_mobile.ilike.%${safe}%`
      );
    }

    const istToday = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
    }).format(new Date());

    const [ordersRes, todayRes, menuRes, catRes, annRes, settingsRes, fbRes, logsRes, accRes, slidesRes] =
      await Promise.all([
        hasSection(admin, 'orders') || hasSection(admin, 'dashboard')
          ? ordersQuery
          : Promise.resolve({ data: [] }),
        supabase
          .from('orders')
          .select('total_amount, payment_status, order_status')
          .eq('order_date', istToday)
          .eq('is_reset', false),
        hasSection(admin, 'menu') || hasSection(admin, 'dashboard') || hasSection(admin, 'homepage')
          ? supabase.from('menu_items').select('*').order('sort_order', { ascending: true })
          : Promise.resolve({ data: [] }),
        hasSection(admin, 'categories') || hasSection(admin, 'menu') || hasSection(admin, 'homepage')
          ? supabase.from('categories').select('*').order('sort_order', { ascending: true })
          : Promise.resolve({ data: [] }),
        hasSection(admin, 'announcements')
          ? supabase.from('announcements').select('*').order('created_at', { ascending: false })
          : Promise.resolve({ data: [] }),
        hasSection(admin, 'homepage') || hasSection(admin, 'settings')
          ? supabase.from('site_settings').select('key, value').in('key', ['homepage', 'store_config'])
          : Promise.resolve({ data: [] }),
        hasSection(admin, 'feedback')
          ? supabase.from('feedback').select('*').order('created_at', { ascending: false }).limit(80)
          : Promise.resolve({ data: [] }),
        admin.role === 'OWNER' || hasSection(admin, 'settings')
          ? supabase
              .from('admin_activity_logs')
              .select('*')
              .order('created_at', { ascending: false })
              .limit(80)
          : Promise.resolve({ data: [] }),
        admin.role === 'OWNER'
          ? supabase
              .from('admin_accounts')
              .select('id, username, role, permissions, is_active, created_by, created_at')
              .order('created_at', { ascending: true })
          : Promise.resolve({ data: [] }),
        admin.role === 'OWNER' || hasSection(admin, 'homepage')
          ? supabase.from('hero_slides').select('*').order('sort_order', { ascending: true })
          : Promise.resolve({ data: [] }),
      ]);

    const todayRows = todayRes.data || [];
    const ordersList = ordersRes.data || [];

    // Compute popular products from loaded order_items
    const productCounts = {};
    for (const o of ordersList) {
      for (const oi of o.order_items || []) {
        const key = oi.item_name;
        if (!productCounts[key]) productCounts[key] = { name: key, quantity: 0, revenue: 0 };
        productCounts[key].quantity += oi.quantity || 0;
        productCounts[key].revenue += oi.line_total || 0;
      }
    }
    const popularProducts = Object.values(productCounts)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 6);

    const stats = {
      istDate: istToday,
      todayOrdersCount: todayRows.length,
      todayTotalValue: todayRows.reduce((s, r) => s + (r.total_amount || 0), 0),
      todayPaidRevenue: todayRows
        .filter((r) => r.payment_status === 'PAID')
        .reduce((s, r) => s + (r.total_amount || 0), 0),
      todayPendingPayments: todayRows.filter((r) => r.payment_status === 'PENDING').length,
      todayCompletedOrders: todayRows.filter((r) => r.order_status === 'COMPLETED').length,
      todayPendingOrders: todayRows.filter(
        (r) => r.order_status !== 'COMPLETED' && r.order_status !== 'CANCELLED'
      ).length,
      popularProducts,
    };

    const sanitizedOrders = ordersList.map((o) => ({
      ...o,
      order_id: o.order_code,
      mobile: o.customer_mobile,
      collection_location: o.collection_location || 'VIT-AP Main Gate',
    }));

    const settingsRows = Array.isArray(settingsRes.data) ? settingsRes.data : [];
    const settingsMap = Object.fromEntries(settingsRows.map((r) => [r.key, r.value]));
    const schedule = evaluateSchedule(settingsMap.store_config || DEFAULT_STORE_CONFIG);

    return res.json({
      admin: {
        username: admin.username,
        role: admin.role,
        permissions: admin.permissions,
      },
      stats,
      orders: sanitizedOrders,
      menuItems: menuRes.data || [],
      categories: catRes.data || [],
      announcements: annRes.data || [],
      homepage: settingsMap.homepage || null,
      slides: slidesRes.error ? [] : slidesRes.data || [],
      storeConfig: schedule.config,
      schedule,
      feedback: fbRes.data || [],
      logs: logsRes.data || [],
      accounts: accRes.data || [],
    });
  } catch (err) {
    return next(err);
  }
});

// Mark payment PAID
router.patch('/orders/:id/mark-paid', requireAdminAuth, requirePermission('orders'), async (req, res, next) => {
  try {
    const orderUuid = req.params.id;
    const supabase = getSupabaseAdmin();

    const { data: existing, error: findErr } = await supabase
      .from('orders')
      .select('id, order_code, payment_status, total_amount')
      .eq('id', orderUuid)
      .single();

    if (findErr || !existing) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    if (existing.payment_status === 'PAID') {
      return res.status(400).json({ error: 'Order is already marked PAID.' });
    }

    const { data: updated, error: updateErr } = await supabase
      .from('orders')
      .update({
        payment_status: 'PAID',
        paid_at: new Date().toISOString(),
        paid_verified_by: req.admin.username,
      })
      .eq('id', orderUuid)
      .select('*, order_items(*)')
      .single();

    if (updateErr) throw updateErr;

    await logAdminActivity(
      supabase,
      req.admin.username,
      'MARK_ORDER_PAID',
      'order',
      existing.order_code,
      { amount: existing.total_amount }
    );

    return res.json({ order: updated });
  } catch (err) {
    return next(err);
  }
});

// Manual Reset Today's Orders & Daily Sequence (OWNER ONLY, preserves historical records)
router.post('/orders/reset-today', requireAdminAuth, requireOwner, async (req, res, next) => {
  try {
    const supabase = getSupabaseAdmin();
    const istToday = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
    }).format(new Date());

    const { data: resetRows, error } = await supabase
      .from('orders')
      .update({
        is_reset: true,
        reset_at: new Date().toISOString(),
        reset_by: req.admin.username,
      })
      .eq('order_date', istToday)
      .eq('is_reset', false)
      .select('id');

    if (error) {
      if (/column .* does not exist/i.test(error.message || '')) {
        return res.status(409).json({
          error:
            'Please run migration 006_daily_reset.sql in Supabase SQL Editor to enable manual daily order reset.',
        });
      }
      throw error;
    }

    const resetCount = (resetRows || []).length;
    await logAdminActivity(
      supabase,
      req.admin.username,
      'MANUAL_RESET_TODAY_ORDERS',
      'orders',
      istToday,
      { istDate: istToday, resetCount }
    );

    return res.json({
      istDate: istToday,
      resetCount,
      message: `Reset ${resetCount} order(s) for ${istToday}. Next order ID will start from 001.`,
    });
  } catch (err) {
    return next(err);
  }
});

// Update order status
const orderStatusSchema = z.object({
  order_status: z.enum(['PENDING', 'PLACED', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED']),
});

router.patch('/orders/:id/status', requireAdminAuth, requirePermission('orders'), async (req, res, next) => {
  try {
    const parsed = orderStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid order status.' });
    }

    const supabase = getSupabaseAdmin();
    const { data: updated, error } = await supabase
      .from('orders')
      .update({ order_status: parsed.data.order_status })
      .eq('id', req.params.id)
      .select('id, order_code, order_status')
      .single();

    if (error || !updated) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    await logAdminActivity(
      supabase,
      req.admin.username,
      'UPDATE_ORDER_STATUS',
      'order',
      updated.order_code,
      { order_status: updated.order_status }
    );

    return res.json({ order: updated });
  } catch (err) {
    return next(err);
  }
});

// Create menu item
const createMenuSchema = z.object({
  id: z.string().trim().regex(/^[a-z0-9-]+$/).min(2).max(80),
  name: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(60),
  subcategory: z.string().trim().max(60).nullable().optional(),
  price: z.number().int().min(1).max(10000),
  dietary: z.enum(['veg', 'non-veg']),
  description: z.string().trim().max(500).default(''),
  image_url: z.string().trim().url(),
  badge: z.string().trim().max(40).nullable().optional(),
  featured: z.boolean().default(false),
  available: z.boolean().default(true),
  prep_time_minutes: z.number().int().min(1).max(120).default(10),
  sort_order: z.number().int().min(0).max(9999).default(100),
});

router.post('/menu', requireAdminAuth, requirePermission('menu'), async (req, res, next) => {
  try {
    const parsed = createMenuSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product data.' });
    }

    const supabase = getSupabaseAdmin();
    const { data: created, error } = await supabase
      .from('menu_items')
      .insert(parsed.data)
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    await logAdminActivity(supabase, req.admin.username, 'CREATE_MENU_ITEM', 'menu_item', created.id);
    return res.status(201).json({ item: created });
  } catch (err) {
    return next(err);
  }
});

// Update menu item
const updateMenuSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  category: z.string().trim().min(2).max(60).optional(),
  subcategory: z.string().trim().max(60).nullable().optional(),
  price: z.number().int().min(1).max(10000).optional(),
  dietary: z.enum(['veg', 'non-veg']).optional(),
  description: z.string().trim().max(500).optional(),
  image_url: z.string().trim().url().optional(),
  badge: z.string().trim().max(40).nullable().optional(),
  featured: z.boolean().optional(),
  available: z.boolean().optional(),
  is_available: z.boolean().optional(),
  prep_time_minutes: z.number().int().min(1).max(120).optional(),
  sort_order: z.number().int().min(0).max(9999).optional(),
});

router.patch('/menu/:id', requireAdminAuth, requirePermission('menu'), async (req, res, next) => {
  try {
    const parsed = updateMenuSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid menu update.' });
    }

    const updates = { ...parsed.data, updated_at: new Date().toISOString() };
    if (updates.is_available !== undefined) {
      updates.available = updates.is_available;
      delete updates.is_available;
    }

    const supabase = getSupabaseAdmin();
    const { data: updated, error } = await supabase
      .from('menu_items')
      .update(updates)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error || !updated) {
      return res.status(404).json({ error: 'Menu item not found.' });
    }

    await logAdminActivity(
      supabase,
      req.admin.username,
      'UPDATE_MENU_ITEM',
      'menu_item',
      updated.id,
      updates
    );

    return res.json({ item: updated });
  } catch (err) {
    return next(err);
  }
});

// Permanent Menu Item Deletion (OWNER ONLY, preserves historical orders)
router.delete('/menu/:id', requireAdminAuth, requireOwner, async (req, res, next) => {
  try {
    const supabase = getSupabaseAdmin();
    const { data: existing, error: findErr } = await supabase
      .from('menu_items')
      .select('id, name')
      .eq('id', req.params.id)
      .single();

    if (findErr || !existing) {
      return res.status(404).json({ error: 'Menu item not found.' });
    }

    const { error: delErr } = await supabase
      .from('menu_items')
      .delete()
      .eq('id', req.params.id);

    if (delErr) {
      if (delErr.code === '23503') {
        return res.status(409).json({
          error:
            'This item has historical orders. Please run migration 005_schedule_and_menu_delete.sql in Supabase so deleting a product preserves historical orders cleanly.',
        });
      }
      throw delErr;
    }

    await logAdminActivity(
      supabase,
      req.admin.username,
      'DELETE_MENU_ITEM',
      'menu_item',
      existing.id,
      { name: existing.name }
    );

    return res.json({ deleted: true, id: existing.id });
  } catch (err) {
    return next(err);
  }
});

// Upsert Category
const categorySchema = z.object({
  id: z.string().trim().regex(/^[a-z0-9-]+$/).min(2).max(60),
  name: z.string().trim().min(2).max(80),
  subtitle: z.string().trim().max(120).default(''),
  description: z.string().trim().max(400).default(''),
  image_url: z.string().trim().url().or(z.literal('')).default(''),
  sort_order: z.number().int().min(0).max(999).default(0),
  is_active: z.boolean().default(true),
});

router.post('/categories', requireAdminAuth, requirePermission('categories'), async (req, res, next) => {
  try {
    const parsed = categorySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category data.' });
    }

    const supabase = getSupabaseAdmin();
    const { data: cat, error } = await supabase
      .from('categories')
      .upsert({ ...parsed.data, updated_at: new Date().toISOString() }, { onConflict: 'id' })
      .select()
      .single();

    if (error) throw error;
    await logAdminActivity(supabase, req.admin.username, 'UPSERT_CATEGORY', 'category', cat.id);
    return res.json({ category: cat });
  } catch (err) {
    return next(err);
  }
});

// Update Homepage / Site Settings
const homepageSettingsSchema = z
  .object({
    hero_title: z.string().trim().min(1).max(120).optional(),
    hero_subtitle: z.string().trim().max(400).optional(),
    hero_image_url: z.string().trim().url().optional(),
    hero_cta_text: z.string().trim().min(1).max(60).optional(),
    secondary_cta_text: z.string().trim().min(1).max(60).optional(),
    collection_location: z.string().trim().min(1).max(120).optional(),
    estimated_collection_note: z.string().trim().max(200).optional(),
    order_opens: z.string().trim().max(100).optional(),
    order_before: z.string().trim().max(100).optional(),
    orders_delivery_at: z.string().trim().max(160).optional(),
  })
  .strict();

router.patch('/settings/homepage', requireAdminAuth, async (req, res, next) => {
  try {
    if (!hasSection(req.admin, 'homepage') && !hasSection(req.admin, 'settings')) {
      return res.status(403).json({ error: 'Access denied. Homepage or Settings permission required.' });
    }
    const parsed = homepageSettingsSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid homepage settings.' });
    }

    const supabase = getSupabaseAdmin();
    const { data: existing } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'homepage')
      .maybeSingle();

    const merged = { ...(existing?.value || {}), ...parsed.data };
    const { data: saved, error } = await supabase
      .from('site_settings')
      .upsert({ key: 'homepage', value: merged, updated_at: new Date().toISOString() }, { onConflict: 'key' })
      .select()
      .single();

    if (error) throw error;
    await logAdminActivity(supabase, req.admin.username, 'UPDATE_HOMEPAGE', 'site_settings', 'homepage');
    return res.json({ homepage: saved.value });
  } catch (err) {
    return next(err);
  }
});

// Hero Slideshow CRUD (OWNER ONLY)
const heroSlideSchema = z.object({
  headline: z.string().trim().min(2, 'Slide headline is required').max(100),
  description: z.string().trim().max(260).default(''),
  image_url: z.string().trim().url('Valid slide image URL is required'),
  price_label: z.string().trim().max(40).nullable().optional(),
  cta_text: z.string().trim().min(1).max(40).default('EXPLORE MENU'),
  target_type: z.enum(['category', 'product', 'url']).default('category'),
  target_value: z.string().trim().min(1).max(200).default('all'),
  sort_order: z.number().int().min(0).max(999).default(0),
  is_active: z.boolean().default(true),
});

router.post('/slides', requireAdminAuth, requireOwner, async (req, res, next) => {
  try {
    const parsed = heroSlideSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid slide data.' });
    }
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('hero_slides')
      .insert(parsed.data)
      .select()
      .single();
    if (error) throw error;
    await logAdminActivity(supabase, req.admin.username, 'CREATE_HERO_SLIDE', 'hero_slide', data.id);
    return res.status(201).json({ slide: data });
  } catch (err) {
    return next(err);
  }
});

router.patch('/slides/:id', requireAdminAuth, requireOwner, async (req, res, next) => {
  try {
    const parsed = heroSlideSchema.partial().safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid slide update.' });
    }
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('hero_slides')
      .update({ ...parsed.data, updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .select()
      .single();
    if (error || !data) return res.status(404).json({ error: 'Slide not found.' });
    await logAdminActivity(supabase, req.admin.username, 'UPDATE_HERO_SLIDE', 'hero_slide', data.id);
    return res.json({ slide: data });
  } catch (err) {
    return next(err);
  }
});

router.delete('/slides/:id', requireAdminAuth, requireOwner, async (req, res, next) => {
  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('hero_slides').delete().eq('id', req.params.id);
    if (error) throw error;
    await logAdminActivity(supabase, req.admin.username, 'DELETE_HERO_SLIDE', 'hero_slide', req.params.id);
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

// Update Store Contact & Ordering Schedule (OWNER ONLY)
const hhmmRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
const storeConfigSchema = z
  .object({
    contact_phone: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/, 'Contact number must be a valid 10-digit Indian mobile number'),
    ordering_enabled: z.boolean(),
    order_start_time: z.string().trim().regex(hhmmRegex, 'Invalid ordering start time (HH:MM)'),
    advance_order_deadline: z
      .string()
      .trim()
      .regex(hhmmRegex, 'Invalid advance-order deadline (HH:MM)'),
    ordering_close_time: z
      .string()
      .trim()
      .regex(hhmmRegex, 'Invalid ordering close time (HH:MM)'),
    delivery_window_start: z
      .string()
      .trim()
      .regex(hhmmRegex, 'Invalid delivery window start (HH:MM)'),
    delivery_window_end: z
      .string()
      .trim()
      .regex(hhmmRegex, 'Invalid delivery window end (HH:MM)'),
  })
  .strict();

router.patch('/settings/store', requireAdminAuth, requireOwner, async (req, res, next) => {
  try {
    const parsed = storeConfigSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid store schedule settings.',
      });
    }

    const supabase = getSupabaseAdmin();
    const { data: saved, error } = await supabase
      .from('site_settings')
      .upsert(
        {
          key: 'store_config',
          value: parsed.data,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'key' }
      )
      .select()
      .single();

    if (error) throw error;

    await logAdminActivity(
      supabase,
      req.admin.username,
      'UPDATE_STORE_SCHEDULE',
      'site_settings',
      'store_config',
      parsed.data
    );

    const schedule = evaluateSchedule(saved.value);
    return res.json({ storeConfig: saved.value, schedule });
  } catch (err) {
    return next(err);
  }
});

// Announcements CRUD
const announcementSchema = z.object({
  title: z.string().trim().min(2).max(140),
  description: z.string().trim().max(500).default(''),
  offer_details: z.string().trim().max(240).default(''),
  image_url: z.string().trim().url().or(z.literal('')).default(''),
  cta_text: z.string().trim().max(60).default('Explore Offer'),
  linked_product_id: z.string().trim().max(80).nullable().optional(),
  linked_url: z.string().trim().max(240).nullable().optional(),
  show_as_popup: z.boolean().default(false),
  show_in_ticker: z.boolean().default(true),
  is_active: z.boolean().default(true),
  starts_at: z.string().nullable().optional(),
  expires_at: z.string().nullable().optional(),
});

router.post('/announcements', requireAdminAuth, requirePermission('announcements'), async (req, res, next) => {
  try {
    const parsed = announcementSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid announcement.' });
    }
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.from('announcements').insert(parsed.data).select().single();
    if (error) throw error;
    await logAdminActivity(supabase, req.admin.username, 'CREATE_ANNOUNCEMENT', 'announcement', data.id);
    return res.status(201).json({ announcement: data });
  } catch (err) {
    return next(err);
  }
});

router.patch('/announcements/:id', requireAdminAuth, requirePermission('announcements'), async (req, res, next) => {
  try {
    const parsed = announcementSchema.partial().safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid announcement update.' });
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('announcements')
      .update({ ...parsed.data, updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .select()
      .single();
    if (error || !data) return res.status(404).json({ error: 'Announcement not found.' });
    await logAdminActivity(supabase, req.admin.username, 'UPDATE_ANNOUNCEMENT', 'announcement', data.id);
    return res.json({ announcement: data });
  } catch (err) {
    return next(err);
  }
});

router.delete('/announcements/:id', requireAdminAuth, requirePermission('announcements'), async (req, res, next) => {
  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('announcements').delete().eq('id', req.params.id);
    if (error) throw error;
    await logAdminActivity(supabase, req.admin.username, 'DELETE_ANNOUNCEMENT', 'announcement', req.params.id);
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

// Image upload to Supabase Storage (requires media-capable section permission)
router.post('/upload-image', requireAdminAuth, async (req, res, next) => {
  try {
    const canUpload =
      req.admin.role === 'OWNER' ||
      req.admin.permissions?.menu ||
      req.admin.permissions?.categories ||
      req.admin.permissions?.homepage ||
      req.admin.permissions?.announcements;
    if (!canUpload) {
      return res.status(403).json({ error: 'Access denied. Media upload permission required.' });
    }
    const { fileName, dataUrl } = req.body || {};
    if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
      return res.status(400).json({ error: 'Valid image file is required.' });
    }

    const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) {
      return res.status(400).json({ error: 'Invalid base64 image format.' });
    }

    const mimeType = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 3 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image must be smaller than 3 MB.' });
    }

    const supabase = getSupabaseAdmin();
    const bucket = 'snackchat-media';
    await supabase.storage.createBucket(bucket, { public: true }).catch(() => {});

    const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${String(fileName || 'upload').replace(/[^a-zA-Z0-9._-]/g, '')}`;
    const { error: uploadErr } = await supabase.storage
      .from(bucket)
      .upload(safeName, buffer, { contentType: mimeType, upsert: false });

    if (uploadErr) {
      return res.status(400).json({ error: uploadErr.message });
    }

    const { data: pub } = supabase.storage.from(bucket).getPublicUrl(safeName);
    await logAdminActivity(supabase, req.admin.username, 'UPLOAD_IMAGE', 'storage', safeName);
    return res.json({ url: pub.publicUrl });
  } catch (err) {
    return next(err);
  }
});

// Owner-only Admin Account Management
router.get('/accounts', requireAdminAuth, requireOwner, async (_req, res, next) => {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('admin_accounts')
      .select('id, username, role, permissions, is_active, created_by, created_at')
      .order('created_at', { ascending: true });
    if (error) throw error;
    return res.json({ accounts: data || [] });
  } catch (err) {
    return next(err);
  }
});

const createAdminSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(80)
    .regex(/^[a-zA-Z0-9_.@-]+$/, 'Username may only contain letters, numbers, @, ., _, -'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(120),
  permissions: z.record(z.boolean()).optional(),
});

router.post('/accounts', requireAdminAuth, requireOwner, async (req, res, next) => {
  try {
    const parsed = createAdminSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid admin account payload.' });
    }

    const supabase = getSupabaseAdmin();
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);

    const { data, error } = await supabase
      .from('admin_accounts')
      .insert({
        username: parsed.data.username,
        password_hash: passwordHash,
        role: 'ADMIN', // Never allow creating a second OWNER via API
        permissions: parsed.data.permissions || {
          dashboard: true,
          orders: true,
          menu: false,
          categories: false,
          homepage: false,
          announcements: false,
          feedback: true,
          settings: false,
        },
        is_active: true,
        created_by: req.admin.username,
      })
      .select('id, username, role, permissions, is_active, created_at')
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    await logAdminActivity(supabase, req.admin.username, 'CREATE_ADMIN_ACCOUNT', 'admin_account', data.username);
    return res.status(201).json({ account: data });
  } catch (err) {
    return next(err);
  }
});

const updateAdminPermissionsSchema = z
  .object({
    dashboard: z.boolean().optional(),
    orders: z.boolean().optional(),
    menu: z.boolean().optional(),
    categories: z.boolean().optional(),
    homepage: z.boolean().optional(),
    announcements: z.boolean().optional(),
    feedback: z.boolean().optional(),
    settings: z.boolean().optional(),
  })
  .strict();

router.patch('/accounts/:id', requireAdminAuth, requireOwner, async (req, res, next) => {
  try {
    const supabase = getSupabaseAdmin();
    const { data: target, error: findErr } = await supabase
      .from('admin_accounts')
      .select('id, username, role')
      .eq('id', req.params.id)
      .single();

    if (findErr || !target) {
      return res.status(404).json({ error: 'Admin account not found.' });
    }

    if (target.role === 'OWNER') {
      return res.status(400).json({ error: 'Primary OWNER account cannot be modified or deactivated here.' });
    }

    const updates = { updated_at: new Date().toISOString() };
    if (typeof req.body.is_active === 'boolean') updates.is_active = req.body.is_active;
    if (req.body.permissions !== undefined) {
      const permParsed = updateAdminPermissionsSchema.safeParse(req.body.permissions);
      if (!permParsed.success) {
        return res.status(400).json({ error: 'Invalid permissions payload.' });
      }
      updates.permissions = permParsed.data;
    }

    const { data: updated, error } = await supabase
      .from('admin_accounts')
      .update(updates)
      .eq('id', req.params.id)
      .select('id, username, role, permissions, is_active, created_at')
      .single();

    if (error) throw error;
    await logAdminActivity(
      supabase,
      req.admin.username,
      'UPDATE_ADMIN_ACCOUNT',
      'admin_account',
      target.username,
      updates
    );
    return res.json({ account: updated });
  } catch (err) {
    return next(err);
  }
});

router.get('/backup', requireAdminAuth, requireOwner, async (req, res, next) => {
  try {
    const supabase = getSupabaseAdmin();
    const [menuRes, ordersRes, itemsRes, feedbackRes] = await Promise.all([
      supabase.from('menu_items').select('*'),
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('order_items').select('*'),
      supabase.from('feedback').select('*').order('created_at', { ascending: false }),
    ]);

    if (menuRes.error) throw menuRes.error;
    if (ordersRes.error) throw ordersRes.error;
    if (itemsRes.error) throw itemsRes.error;
    if (feedbackRes.error) throw feedbackRes.error;

    await logAdminActivity(supabase, req.admin.username, 'EXPORT_BACKUP', 'database', 'all');

    return res.json({
      exportedAt: new Date().toISOString(),
      brand: 'SNACKCHAT ~SRN',
      data: {
        menu_items: menuRes.data,
        orders: ordersRes.data,
        order_items: itemsRes.data,
        feedback: feedbackRes.data,
      },
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
