import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  LogOut,
  Search,
  RefreshCw,
  CheckCircle2,
  Download,
  Star,
  ClipboardList,
  Utensils,
  MessageSquare,
  Activity,
  Loader2,
  AlertCircle,
  ArrowLeft,
  LayoutDashboard,
  Layers,
  Image as ImageIcon,
  Megaphone,
  Settings,
  Plus,
  Trash2,
  Upload,
  Users,
  Clock,
} from 'lucide-react';
import { api } from '../services/api';
import { formatINR, formatDateTimeIST } from '../utils/formatters';
import { downloadOrderReceiptPDF } from '../utils/pdfReceipt';
import { BrandLogo } from '../components/ui/BrandLogo';
import { HeroSlideshow } from '../components/home/HeroSlideshow';

const ADMIN_TOKEN_KEY = 'snackchat_srn_admin_token';

const PERMISSION_KEYS = [
  'dashboard',
  'orders',
  'menu',
  'categories',
  'homepage',
  'announcements',
  'feedback',
  'settings',
];

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function AdminPage() {
  const [token, setToken] = useState(() => sessionStorage.getItem(ADMIN_TOKEN_KEY) || '');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Order filters
  const [searchQ, setSearchQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [savingId, setSavingId] = useState('');

  // Menu inline edits & new product form
  const [menuEdits, setMenuEdits] = useState({});
  const [expandedMenuId, setExpandedMenuId] = useState('');
  const [newProduct, setNewProduct] = useState({
    id: '',
    name: '',
    category: 'pizza-studio',
    price: 159,
    dietary: 'veg',
    description: '',
    image_url: '',
    sort_order: 26,
    featured: false,
  });

  // Store Contact & Ordering Schedule (OWNER)
  const [storeConfigForm, setStoreConfigForm] = useState({
    contact_phone: '7032593577',
    ordering_enabled: true,
    order_start_time: '16:00',
    advance_order_deadline: '15:30',
    ordering_close_time: '22:30',
    delivery_window_start: '17:00',
    delivery_window_end: '18:00',
  });

  // Category form
  const [newCategory, setNewCategory] = useState({
    id: '',
    name: '',
    subtitle: '',
    description: '',
    image_url: '',
    sort_order: 8,
    is_active: true,
  });

  // Homepage & Timings form
  const [homepageForm, setHomepageForm] = useState({
    hero_title: '',
    hero_subtitle: '',
    hero_image_url: '',
    hero_cta_text: '',
    secondary_cta_text: '',
    collection_location: 'VIT-AP Main Gate',
    estimated_collection_note: '',
    order_opens: '11:00 AM IST',
    order_before: '10:30 PM IST',
    orders_delivery_at: '11:00 AM – 11:00 PM IST at VIT-AP Main Gate',
  });

  // Announcement form
  const [newAnnouncement, setNewAnnouncement] = useState({
    title: '',
    description: '',
    offer_details: '',
    image_url: '',
    cta_text: 'Explore Offer',
    linked_product_id: '',
    show_as_popup: true,
    show_in_ticker: true,
    expires_at: '',
  });

  // Hero Slideshow (OWNER)
  const [slideEdits, setSlideEdits] = useState({});
  const [showSlidePreview, setShowSlidePreview] = useState(true);
  const [newSlide, setNewSlide] = useState({
    headline: '',
    description: '',
    image_url: '',
    price_label: '',
    cta_text: 'EXPLORE MENU',
    target_type: 'category',
    target_value: 'all',
    sort_order: 1,
    is_active: true,
  });

  // Owner: new admin account
  const [newAdmin, setNewAdmin] = useState({
    username: '',
    password: '',
    permissions: {
      dashboard: true,
      orders: true,
      menu: false,
      categories: false,
      homepage: false,
      announcements: false,
      feedback: true,
      settings: false,
    },
  });

  const notify = (msg) => {
    setActionSuccess(msg);
    setTimeout(() => setActionSuccess(''), 3500);
  };

  const fetchDashboard = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setActionError('');
    try {
      const params = {};
      if (searchQ.trim()) params.q = searchQ.trim();
      if (statusFilter) params.paymentStatus = statusFilter;
      if (orderStatusFilter) params.orderStatus = orderStatusFilter;
      if (dateFilter) params.date = dateFilter;

      const data = await api.adminGetDashboard(token, params);
      setDashboard(data);
      if (data.homepage) {
        setHomepageForm((prev) => ({ ...prev, ...data.homepage }));
      }
      if (data.storeConfig) {
        setStoreConfigForm((prev) => ({ ...prev, ...data.storeConfig }));
      }
    } catch (err) {
      if (err?.status === 401) {
        sessionStorage.removeItem(ADMIN_TOKEN_KEY);
        setToken('');
      } else {
        setActionError(err?.message || 'Failed to load dashboard.');
      }
    } finally {
      setLoading(false);
    }
  }, [token, searchQ, statusFilter, orderStatusFilter, dateFilter]);

  useEffect(() => {
    if (token) fetchDashboard();
  }, [token, fetchDashboard]);

  const adminInfo = dashboard?.admin || { role: 'ADMIN', permissions: {} };
  const canAccess = (section) =>
    adminInfo.role === 'OWNER' || Boolean(adminInfo.permissions?.[section]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await api.adminLogin(username.trim(), password);
      sessionStorage.setItem(ADMIN_TOKEN_KEY, res.token);
      setToken(res.token);
      setPassword('');
    } catch (err) {
      setLoginError(err?.message || 'Invalid credentials.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    setToken('');
    setDashboard(null);
  };

  const handleImageFileUpload = async (file, onUrl) => {
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      const res = await api.adminUploadImage(token, { fileName: file.name, dataUrl });
      onUrl(res.url);
      notify('Image uploaded successfully.');
    } catch (err) {
      setActionError(err?.message || 'Image upload failed.');
    }
  };

  const handleMarkPaid = async (order) => {
    const confirmed = window.confirm(
      `Confirm payment collection of ${formatINR(order.total_amount)} for Order ${order.order_code}?`
    );
    if (!confirmed) return;
    setSavingId(order.id);
    try {
      await api.adminMarkPaid(token, order.id);
      notify(`Order ${order.order_code} marked PAID.`);
      await fetchDashboard();
    } catch (err) {
      setActionError(err?.message || 'Could not mark paid.');
    } finally {
      setSavingId('');
    }
  };

  const handleOrderStatusChange = async (order, newStatus) => {
    setSavingId(order.id);
    try {
      await api.adminUpdateOrderStatus(token, order.id, newStatus);
      notify(`Order ${order.order_code} status → ${newStatus}`);
      await fetchDashboard();
    } catch (err) {
      setActionError(err?.message || 'Failed to update order status.');
    } finally {
      setSavingId('');
    }
  };

  const handleResetTodayOrders = async () => {
    const confirmed = window.confirm(
      "Reset today's orders and restart the daily Order ID sequence from 001? Historical records are preserved in the database."
    );
    if (!confirmed) return;
    setActionError('');
    setLoading(true);
    try {
      const res = await api.adminResetTodayOrders(token);
      notify(res.message || "Today's orders reset. Next Order ID starts from 001.");
      await fetchDashboard();
    } catch (err) {
      setActionError(err?.message || "Failed to reset today's orders.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveMenuItem = async (item) => {
    const edits = menuEdits[item.id];
    if (!edits) return;
    setSavingId(item.id);
    try {
      const payload = {};
      if (edits.name !== undefined) payload.name = edits.name;
      if (edits.category !== undefined) payload.category = edits.category;
      if (edits.dietary !== undefined) payload.dietary = edits.dietary;
      if (edits.badge !== undefined) payload.badge = edits.badge.trim() || null;
      if (edits.price !== undefined) payload.price = Number(edits.price);
      if (edits.sort_order !== undefined) payload.sort_order = Number(edits.sort_order);
      if (edits.description !== undefined) payload.description = edits.description;
      if (edits.image_url !== undefined) payload.image_url = edits.image_url;
      await api.adminUpdateMenuItem(token, item.id, payload);
      setMenuEdits((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
      if (expandedMenuId === item.id) setExpandedMenuId('');
      notify(`Updated ${edits.name || item.name}.`);
      await fetchDashboard();
    } catch (err) {
      setActionError(err?.message || 'Failed to update product.');
    } finally {
      setSavingId('');
    }
  };

  const handleToggleMenuField = async (item, field) => {
    setSavingId(item.id);
    try {
      await api.adminUpdateMenuItem(token, item.id, { [field]: !item[field] });
      await fetchDashboard();
    } catch (err) {
      setActionError(err?.message || 'Failed to update product.');
    } finally {
      setSavingId('');
    }
  };

  const handleDeleteMenuItem = async (item) => {
    const confirmed = window.confirm(
      `Permanently delete "${item.name}" from the menu? Historical orders will be preserved.`
    );
    if (!confirmed) return;
    setSavingId(item.id);
    setActionError('');
    try {
      await api.adminDeleteMenuItem(token, item.id);
      notify(`Deleted ${item.name} from menu.`);
      await fetchDashboard();
    } catch (err) {
      setActionError(err?.message || 'Failed to delete product.');
    } finally {
      setSavingId('');
    }
  };

  const handleSaveStoreConfig = async (e) => {
    e.preventDefault();
    setActionError('');
    if (!/^[6-9]\d{9}$/.test(storeConfigForm.contact_phone.trim())) {
      setActionError('Business contact number must be a valid 10-digit Indian mobile number.');
      return;
    }
    if (dashboard?.storeConfig?.ordering_enabled && !storeConfigForm.ordering_enabled) {
      const confirmed = window.confirm(
        'Are you sure you want to close ordering? Customers will not be able to place orders until you reopen it.'
      );
      if (!confirmed) return;
    }
    try {
      await api.adminUpdateStoreConfig(token, {
        ...storeConfigForm,
        contact_phone: storeConfigForm.contact_phone.trim(),
      });
      notify('Store contact & ordering schedule saved.');
      await fetchDashboard();
    } catch (err) {
      setActionError(err?.message || 'Failed to save store settings.');
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      await api.adminCreateMenuItem(token, {
        ...newProduct,
        price: Number(newProduct.price),
        sort_order: Number(newProduct.sort_order),
      });
      setNewProduct({
        id: '',
        name: '',
        category: 'pizza-studio',
        price: 159,
        dietary: 'veg',
        description: '',
        image_url: '',
        sort_order: 26,
        featured: false,
      });
      notify('New menu product added.');
      await fetchDashboard();
    } catch (err) {
      setActionError(err?.message || 'Failed to create product.');
    }
  };

  const handleUpsertCategory = async (catPayload) => {
    try {
      await api.adminUpsertCategory(token, catPayload);
      notify(`Category "${catPayload.name}" saved.`);
      await fetchDashboard();
    } catch (err) {
      setActionError(err?.message || 'Failed to save category.');
    }
  };

  const handleSaveHomepage = async (e) => {
    e.preventDefault();
    try {
      await api.adminUpdateHomepage(token, homepageForm);
      notify('Homepage settings saved.');
      await fetchDashboard();
    } catch (err) {
      setActionError(err?.message || 'Failed to save homepage settings.');
    }
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    try {
      await api.adminCreateAnnouncement(token, {
        ...newAnnouncement,
        linked_product_id: newAnnouncement.linked_product_id || null,
        expires_at: newAnnouncement.expires_at
          ? new Date(newAnnouncement.expires_at).toISOString()
          : null,
      });
      setNewAnnouncement({
        title: '',
        description: '',
        offer_details: '',
        image_url: '',
        cta_text: 'Explore Offer',
        linked_product_id: '',
        show_as_popup: true,
        show_in_ticker: true,
        expires_at: '',
      });
      notify('Announcement published.');
      await fetchDashboard();
    } catch (err) {
      setActionError(err?.message || 'Failed to publish announcement.');
    }
  };

  const handleCreateAdminAccount = async (e) => {
    e.preventDefault();
    try {
      await api.adminCreateAccount(token, newAdmin);
      setNewAdmin({
        username: '',
        password: '',
        permissions: {
          dashboard: true,
          orders: true,
          menu: false,
          categories: false,
          homepage: false,
          announcements: false,
          feedback: true,
          settings: false,
        },
      });
      notify('Admin account created.');
      await fetchDashboard();
    } catch (err) {
      setActionError(err?.message || 'Failed to create admin account.');
    }
  };

  const handleExportBackup = async () => {
    try {
      const backup = await api.adminCreateBackup(token);
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `snackchat-srn-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      notify('Backup exported.');
    } catch (err) {
      setActionError(err?.message || 'Backup export failed.');
    }
  };

  if (!token) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-midnight px-4 py-12 text-ivory">
        <div className="mb-8">
          <BrandLogo variant="light" size="md" />
        </div>
        <div className="w-full max-w-md rounded-3xl border border-champagne/25 bg-white/5 p-8 backdrop-blur-md shadow-editorial-lg">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-champagne">
            <ShieldCheck className="h-4 w-4" />
            <span>Authorized Staff Only</span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-semibold">Admin Portal</h1>
          <p className="mt-1 text-xs text-ivory/70">
            Sign in with your Owner or Admin credentials.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-champagne/90">
                Username
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-xl border border-champagne/25 bg-midnight/60 px-4 py-3 text-sm text-ivory placeholder:text-ivory/35 focus:border-champagne focus:outline-none"
                placeholder="Enter username"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-champagne/90">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-champagne/25 bg-midnight/60 px-4 py-3 text-sm text-ivory placeholder:text-ivory/35 focus:border-champagne focus:outline-none"
                placeholder="Enter password"
              />
            </div>

            {loginError && (
              <div className="flex items-center gap-2 rounded-xl border border-red-400/40 bg-red-500/15 px-3 py-2 text-xs text-red-200">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-champagne py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-midnight transition hover:bg-white disabled:opacity-60"
            >
              {loginLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-champagne/75 hover:text-champagne"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const stats = dashboard?.stats || {};
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, perm: 'dashboard' },
    { id: 'orders', label: 'Orders', icon: ClipboardList, perm: 'orders' },
    { id: 'menu', label: 'Menu & Prep', icon: Utensils, perm: 'menu' },
    { id: 'categories', label: 'Categories', icon: Layers, perm: 'categories' },
    { id: 'homepage', label: 'Homepage', icon: ImageIcon, perm: 'homepage' },
    { id: 'announcements', label: 'Offers & Alerts', icon: Megaphone, perm: 'announcements' },
    { id: 'feedback', label: 'Feedback', icon: MessageSquare, perm: 'feedback' },
    { id: 'settings', label: 'Settings & Access', icon: Settings, perm: 'settings' },
  ].filter((t) => canAccess(t.perm));

  useEffect(() => {
    if (dashboard && tabs.length > 0 && !tabs.some((t) => t.id === activeTab)) {
      setActiveTab(tabs[0].id);
    }
  }, [dashboard, tabs, activeTab]);

  const feedbackList = dashboard?.feedback || [];
  const avgRating =
    feedbackList.length > 0
      ? (feedbackList.reduce((s, f) => s + (f.rating || 0), 0) / feedbackList.length).toFixed(1)
      : '—';

  return (
    <div className="min-h-screen bg-editorial-canvas text-deep-text">
      {/* Top Bar */}
      <header className="border-b border-champagne/25 bg-midnight text-ivory">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <BrandLogo variant="light" size="sm" />
            <span className="rounded-full border border-champagne/35 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-champagne">
              {adminInfo.username} • {adminInfo.role}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {adminInfo.role === 'OWNER' && (
              <button
                type="button"
                onClick={handleExportBackup}
                className="inline-flex items-center gap-1.5 rounded-full border border-champagne/30 px-3.5 py-2 text-xs font-medium text-champagne transition hover:bg-champagne hover:text-midnight"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Backup JSON</span>
              </button>
            )}
            <button
              type="button"
              onClick={fetchDashboard}
              className="inline-flex items-center gap-1.5 rounded-full border border-champagne/30 px-3.5 py-2 text-xs font-medium text-champagne transition hover:bg-champagne hover:text-midnight"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full bg-champagne px-3.5 py-2 text-xs font-semibold text-midnight transition hover:bg-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        {actionError && (
          <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}
        {actionSuccess && (
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-brand/30 bg-emerald-brand/10 px-4 py-3 text-xs font-medium text-midnight">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-brand" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex gap-2 overflow-x-auto border-b border-midnight/10 pb-3">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                  active
                    ? 'bg-midnight text-champagne shadow-sm'
                    : 'bg-white/90 text-midnight/75 hover:bg-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* A. DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-midnight/10 bg-white px-5 py-3.5 text-xs shadow-sm">
              <span className="text-midnight/75">
                Daily orders &amp; Order ID sequence automatically reset every day at{' '}
                <strong className="font-mono text-midnight">12:00 AM IST</strong>.
              </span>
              {adminInfo.role === 'OWNER' && (
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleResetTodayOrders}
                  className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-red-50 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Manual Reset Today&apos;s Orders</span>
                </button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { label: "Today's Orders (IST)", value: stats.todayOrdersCount ?? 0 },
                { label: 'Total Order Value', value: formatINR(stats.todayTotalValue ?? 0) },
                { label: 'Verified Paid Revenue', value: formatINR(stats.todayPaidRevenue ?? 0) },
                { label: 'Completed Orders', value: stats.todayCompletedOrders ?? 0 },
                { label: 'Pending Orders', value: stats.todayPendingOrders ?? 0 },
                { label: 'Pending Payments', value: stats.todayPendingPayments ?? 0 },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-midnight/10 bg-white p-5 shadow-sm"
                >
                  <p className="font-mono text-[11px] uppercase tracking-wider text-midnight/60">
                    {stat.label}
                  </p>
                  <p className="mt-2 font-display text-3xl font-semibold text-midnight">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-midnight/10 bg-white p-6 shadow-sm">
              <h2 className="font-display text-xl font-semibold text-midnight">
                Popular Products
              </h2>
              {(stats.popularProducts || []).length === 0 ? (
                <p className="mt-2 text-xs text-midnight/60">No order data yet.</p>
              ) : (
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {stats.popularProducts.map((p) => (
                    <div
                      key={p.name}
                      className="flex items-center justify-between rounded-xl border border-midnight/10 bg-ivory/60 px-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-midnight">{p.name}</p>
                        <p className="font-mono text-xs text-midnight/60">{p.quantity} sold</p>
                      </div>
                      <span className="font-mono text-sm font-semibold text-emerald-brand">
                        {formatINR(p.revenue)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* B. ORDER MANAGEMENT */}
        {activeTab === 'orders' && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-4">
              <div className="relative sm:col-span-2">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-midnight/45" />
                <input
                  type="text"
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  placeholder="Search Order ID (SC-...) or mobile..."
                  className="w-full rounded-full border border-midnight/15 bg-white py-2.5 pl-11 pr-4 text-sm focus:border-emerald-brand focus:outline-none"
                />
              </div>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="rounded-full border border-midnight/15 bg-white px-4 py-2.5 text-xs text-midnight"
              />
              <div className="flex gap-2">
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="flex-1 rounded-full border border-midnight/15 bg-white px-3 py-2 text-xs font-semibold text-midnight"
                >
                  <option value="">All Order Status</option>
                  {['PENDING', 'PLACED', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED'].map(
                    (s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    )
                  )}
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="flex-1 rounded-full border border-midnight/15 bg-white px-3 py-2 text-xs font-semibold text-midnight"
                >
                  <option value="">All Payment</option>
                  <option value="PENDING">PENDING</option>
                  <option value="PAID">PAID</option>
                </select>
              </div>
            </div>

            {adminInfo.role === 'OWNER' && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-midnight/10 bg-white px-5 py-3 text-xs shadow-sm">
                <span className="text-midnight/75">
                  Orders auto-reset at <strong>12:00 AM IST</strong>. Need to restart today&apos;s sequence early?
                </span>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleResetTodayOrders}
                  className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-red-50 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Reset Today&apos;s Orders</span>
                </button>
              </div>
            )}

            <div className="space-y-4">
              {(dashboard?.orders || []).map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-midnight/10 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-base font-semibold text-midnight">
                          {order.order_code}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                            order.payment_status === 'PAID'
                              ? 'bg-emerald-brand text-white'
                              : 'bg-champagne/45 text-midnight'
                          }`}
                        >
                          {order.payment_status}
                        </span>
                        <select
                          value={order.order_status}
                          disabled={savingId === order.id}
                          onChange={(e) => handleOrderStatusChange(order, e.target.value)}
                          className="rounded-full border border-midnight/15 bg-ivory px-2.5 py-0.5 font-mono text-[11px] font-semibold text-midnight"
                        >
                          {['PENDING', 'PLACED', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED'].map(
                            (s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                      <p className="mt-1 text-sm font-medium text-midnight">
                        {order.customer_name} •{' '}
                        <span className="font-mono text-xs">{order.customer_mobile}</span>
                      </p>
                      <p className="text-xs text-midnight/60">
                        {formatDateTimeIST(order.created_at)} • {order.collection_location}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-lg font-semibold text-midnight">
                        {formatINR(order.total_amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          downloadOrderReceiptPDF({
                            ...order,
                            order_id: order.order_code,
                            mobile: order.customer_mobile,
                            items: order.order_items || [],
                          })
                        }
                        className="rounded-full border border-midnight/15 px-3 py-1.5 text-xs font-medium text-midnight hover:bg-ivory"
                      >
                        Receipt
                      </button>
                      {order.payment_status === 'PENDING' && (
                        <button
                          type="button"
                          disabled={savingId === order.id}
                          onClick={() => handleMarkPaid(order)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-brand px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-midnight disabled:opacity-60"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Mark PAID</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 border-t border-midnight/8 pt-3 text-xs text-midnight/80">
                    {(order.order_items || [])
                      .map((i) => `${i.item_name} × ${i.quantity} (${formatINR(i.line_total)})`)
                      .join('  •  ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* C. MENU & PREPARATION TIME MANAGEMENT */}
        {activeTab === 'menu' && (
          <div className="space-y-6">
            <form
              onSubmit={handleCreateProduct}
              className="rounded-2xl border border-midnight/10 bg-white p-5 shadow-sm space-y-4"
            >
              <h2 className="font-display text-xl font-semibold text-midnight">
                Add New Menu Product
              </h2>
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  required
                  placeholder="Slug ID (e.g. peri-fries)"
                  value={newProduct.id}
                  onChange={(e) => setNewProduct({ ...newProduct, id: e.target.value })}
                  className="rounded-xl border border-midnight/15 px-3 py-2 text-xs font-mono"
                />
                <input
                  required
                  placeholder="Product Name"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="rounded-xl border border-midnight/15 px-3 py-2 text-xs"
                />
                <select
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                  className="rounded-xl border border-midnight/15 px-3 py-2 text-xs"
                >
                  {(dashboard?.categories || []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  required
                  type="number"
                  min={1}
                  placeholder="Price (₹)"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                  className="rounded-xl border border-midnight/15 px-3 py-2 text-xs font-mono"
                />
                <input
                  required
                  type="number"
                  min={0}
                  placeholder="Display Order"
                  value={newProduct.sort_order}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, sort_order: e.target.value })
                  }
                  className="rounded-xl border border-midnight/15 px-3 py-2 text-xs font-mono"
                />
                <select
                  value={newProduct.dietary}
                  onChange={(e) => setNewProduct({ ...newProduct, dietary: e.target.value })}
                  className="rounded-xl border border-midnight/15 px-3 py-2 text-xs"
                >
                  <option value="veg">Veg</option>
                  <option value="non-veg">Non-Veg</option>
                </select>
              </div>
              <div className="flex flex-wrap gap-3 items-center">
                <input
                  required
                  placeholder="Image URL (or upload)"
                  value={newProduct.image_url}
                  onChange={(e) => setNewProduct({ ...newProduct, image_url: e.target.value })}
                  className="flex-1 min-w-[200px] rounded-xl border border-midnight/15 px-3 py-2 text-xs"
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-midnight/20 px-4 py-2 text-xs font-medium hover:bg-ivory">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleImageFileUpload(e.target.files?.[0], (url) =>
                        setNewProduct((p) => ({ ...p, image_url: url }))
                      )
                    }
                  />
                </label>
              </div>
              <input
                placeholder="Description"
                value={newProduct.description}
                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                className="w-full rounded-xl border border-midnight/15 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-midnight px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-champagne hover:bg-emerald-brand hover:text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Product</span>
              </button>
            </form>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(dashboard?.menuItems || []).map((item) => {
                const edit = menuEdits[item.id] || {};
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-2xl border border-midnight/10 bg-white p-4 shadow-sm space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-base font-semibold text-midnight">
                          {item.name}
                        </h3>
                        <p className="font-mono text-[11px] text-midnight/55">{item.category}</p>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleMenuField(item, 'featured')}
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${
                            item.featured
                              ? 'bg-champagne text-midnight'
                              : 'bg-midnight/5 text-midnight/50'
                          }`}
                        >
                          Featured
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleMenuField(item, 'available')}
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${
                            item.available
                              ? 'bg-emerald-brand/15 text-emerald-brand'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {item.available ? 'Available' : 'Sold Out'}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <label className="space-y-1">
                        <span className="text-[10px] uppercase text-midnight/60">Price (₹)</span>
                        <input
                          type="number"
                          min={1}
                          value={edit.price ?? item.price}
                          onChange={(e) =>
                            setMenuEdits((p) => ({
                              ...p,
                              [item.id]: { ...p[item.id], price: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-midnight/15 px-2.5 py-1.5 font-mono"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[10px] uppercase text-midnight/60">
                          Display Order
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={edit.sort_order ?? item.sort_order ?? 0}
                          onChange={(e) =>
                            setMenuEdits((p) => ({
                              ...p,
                              [item.id]: { ...p[item.id], sort_order: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-midnight/15 px-2.5 py-1.5 font-mono"
                        />
                      </label>
                    </div>

                    {expandedMenuId === item.id && (
                      <div className="space-y-2.5 border-t border-midnight/10 pt-3 text-xs">
                        <label className="block space-y-1">
                          <span className="text-[10px] uppercase text-midnight/60">Name</span>
                          <input
                            value={edit.name ?? item.name}
                            onChange={(e) =>
                              setMenuEdits((p) => ({
                                ...p,
                                [item.id]: { ...p[item.id], name: e.target.value },
                              }))
                            }
                            className="w-full rounded-lg border border-midnight/15 px-2.5 py-1.5"
                          />
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <label className="space-y-1">
                            <span className="text-[10px] uppercase text-midnight/60">Category</span>
                            <select
                              value={edit.category ?? item.category}
                              onChange={(e) =>
                                setMenuEdits((p) => ({
                                  ...p,
                                  [item.id]: { ...p[item.id], category: e.target.value },
                                }))
                              }
                              className="w-full rounded-lg border border-midnight/15 px-2 py-1.5"
                            >
                              {(dashboard?.categories || []).map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.name}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label className="space-y-1">
                            <span className="text-[10px] uppercase text-midnight/60">Dietary</span>
                            <select
                              value={edit.dietary ?? item.dietary}
                              onChange={(e) =>
                                setMenuEdits((p) => ({
                                  ...p,
                                  [item.id]: { ...p[item.id], dietary: e.target.value },
                                }))
                              }
                              className="w-full rounded-lg border border-midnight/15 px-2 py-1.5"
                            >
                              <option value="veg">Veg</option>
                              <option value="non-veg">Non-Veg</option>
                            </select>
                          </label>
                        </div>
                        <label className="block space-y-1">
                          <span className="text-[10px] uppercase text-midnight/60">Badge (Optional)</span>
                          <input
                            placeholder="e.g. Bestseller, Chef's Pick"
                            value={edit.badge ?? item.badge ?? ''}
                            onChange={(e) =>
                              setMenuEdits((p) => ({
                                ...p,
                                [item.id]: { ...p[item.id], badge: e.target.value },
                              }))
                            }
                            className="w-full rounded-lg border border-midnight/15 px-2.5 py-1.5"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] uppercase text-midnight/60">Description</span>
                          <textarea
                            rows={2}
                            value={edit.description ?? item.description ?? ''}
                            onChange={(e) =>
                              setMenuEdits((p) => ({
                                ...p,
                                [item.id]: { ...p[item.id], description: e.target.value },
                              }))
                            }
                            className="w-full rounded-lg border border-midnight/15 px-2.5 py-1.5"
                          />
                        </label>
                        <div className="space-y-1">
                          <span className="text-[10px] uppercase text-midnight/60">Image URL</span>
                          <div className="flex gap-2">
                            <input
                              value={edit.image_url ?? item.image_url ?? ''}
                              onChange={(e) =>
                                setMenuEdits((p) => ({
                                  ...p,
                                  [item.id]: { ...p[item.id], image_url: e.target.value },
                                }))
                              }
                              className="flex-1 rounded-lg border border-midnight/15 px-2.5 py-1.5"
                            />
                            <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-midnight/20 px-2.5 py-1.5 font-medium hover:bg-ivory">
                              <Upload className="h-3 w-3" />
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) =>
                                  handleImageFileUpload(e.target.files?.[0], (url) =>
                                    setMenuEdits((p) => ({
                                      ...p,
                                      [item.id]: { ...p[item.id], image_url: url },
                                    }))
                                  )
                                }
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedMenuId((cur) => (cur === item.id ? '' : item.id))
                        }
                        className="flex-1 rounded-full border border-midnight/15 py-2 text-[11px] font-semibold uppercase tracking-wider text-midnight hover:bg-ivory"
                      >
                        {expandedMenuId === item.id ? 'Hide Details' : 'Edit Details'}
                      </button>
                      {menuEdits[item.id] && (
                        <button
                          type="button"
                          disabled={savingId === item.id}
                          onClick={() => handleSaveMenuItem(item)}
                          className="flex-1 rounded-full bg-midnight py-2 text-[11px] font-semibold uppercase tracking-wider text-champagne hover:bg-emerald-brand hover:text-white"
                        >
                          Save Changes
                        </button>
                      )}
                      {adminInfo.role === 'OWNER' && (
                        <button
                          type="button"
                          disabled={savingId === item.id}
                          onClick={() => handleDeleteMenuItem(item)}
                          title="Delete product (Owner only)"
                          className="flex items-center justify-center rounded-full border border-red-200 px-3 py-2 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                          aria-label={`Delete ${item.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* D. CATEGORY MANAGEMENT */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleUpsertCategory({
                  ...newCategory,
                  sort_order: Number(newCategory.sort_order),
                });
              }}
              className="rounded-2xl border border-midnight/10 bg-white p-5 shadow-sm space-y-3"
            >
              <h2 className="font-display text-xl font-semibold text-midnight">
                Add / Update Category
              </h2>
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  required
                  placeholder="Category ID (e.g. desserts)"
                  value={newCategory.id}
                  onChange={(e) => setNewCategory({ ...newCategory, id: e.target.value })}
                  className="rounded-xl border border-midnight/15 px-3 py-2 text-xs font-mono"
                />
                <input
                  required
                  placeholder="Category Name"
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                  className="rounded-xl border border-midnight/15 px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  placeholder="Sort Order"
                  value={newCategory.sort_order}
                  onChange={(e) =>
                    setNewCategory({ ...newCategory, sort_order: e.target.value })
                  }
                  className="rounded-xl border border-midnight/15 px-3 py-2 text-xs font-mono"
                />
              </div>
              <div className="flex flex-wrap gap-3 items-center">
                <input
                  placeholder="Image URL"
                  value={newCategory.image_url}
                  onChange={(e) => setNewCategory({ ...newCategory, image_url: e.target.value })}
                  className="flex-1 min-w-[200px] rounded-xl border border-midnight/15 px-3 py-2 text-xs"
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-midnight/20 px-4 py-2 text-xs font-medium hover:bg-ivory">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleImageFileUpload(e.target.files?.[0], (url) =>
                        setNewCategory((c) => ({ ...c, image_url: url }))
                      )
                    }
                  />
                </label>
              </div>
              <button
                type="submit"
                className="rounded-full bg-midnight px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-champagne"
              >
                Save Category
              </button>
            </form>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(dashboard?.categories || []).map((cat) => (
                <div
                  key={cat.id}
                  className="rounded-2xl border border-midnight/10 bg-white p-4 shadow-sm space-y-3"
                >
                  {cat.image_url && (
                    <img
                      src={cat.image_url}
                      alt={cat.name}
                      className="h-32 w-full rounded-xl object-cover"
                    />
                  )}
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-midnight">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-midnight/60">{cat.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleUpsertCategory({ ...cat, is_active: !cat.is_active })
                      }
                      className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase ${
                        cat.is_active
                          ? 'bg-emerald-brand/15 text-emerald-brand'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {cat.is_active ? 'Active' : 'Hidden'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* E. HOMEPAGE — HERO SLIDESHOW MANAGEMENT */}
        {activeTab === 'homepage' && (
          <div className="space-y-6">
            {adminInfo.role !== 'OWNER' ? (
              <div className="rounded-2xl border border-midnight/10 bg-white p-6 text-xs text-midnight/70">
                Hero Slideshow management is restricted to the primary OWNER account.
              </div>
            ) : (
              <>
                {/* Live Slideshow Preview */}
                <div className="rounded-2xl border border-midnight/10 bg-white p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-display text-xl font-semibold text-midnight">
                        Hero Slideshow Preview
                      </h2>
                      <p className="text-xs text-midnight/60">
                        Live preview of active slides as seen on the customer homepage.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSlidePreview((p) => !p)}
                      className="rounded-full border border-midnight/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-midnight hover:bg-ivory"
                    >
                      {showSlidePreview ? 'Hide Preview' : 'Show Preview'}
                    </button>
                  </div>
                  {showSlidePreview && (
                    <HeroSlideshow slides={dashboard?.slides || []} previewMode />
                  )}
                </div>

                {/* Add New Slide */}
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setActionError('');
                    try {
                      await api.adminCreateSlide(token, {
                        ...newSlide,
                        price_label: newSlide.price_label.trim() || null,
                        sort_order: Number(newSlide.sort_order) || 0,
                      });
                      setNewSlide({
                        headline: '',
                        description: '',
                        image_url: '',
                        price_label: '',
                        cta_text: 'EXPLORE MENU',
                        target_type: 'category',
                        target_value: 'all',
                        sort_order: (dashboard?.slides?.length || 0) + 1,
                        is_active: true,
                      });
                      notify('Hero slide added.');
                      await fetchDashboard();
                    } catch (err) {
                      setActionError(err?.message || 'Failed to add slide.');
                    }
                  }}
                  className="rounded-2xl border border-midnight/10 bg-white p-6 shadow-sm space-y-4"
                >
                  <h2 className="font-display text-xl font-semibold text-midnight">
                    Add Hero Slide
                  </h2>
                  <div className="grid gap-3 sm:grid-cols-3 text-xs">
                    <input
                      required
                      placeholder="Headline (e.g. Crispy Chicken Popcorn)"
                      value={newSlide.headline}
                      onChange={(e) => setNewSlide({ ...newSlide, headline: e.target.value })}
                      className="rounded-xl border border-midnight/15 px-3 py-2"
                    />
                    <input
                      placeholder="Price / Offer Badge (optional, e.g. From ₹159)"
                      value={newSlide.price_label}
                      onChange={(e) => setNewSlide({ ...newSlide, price_label: e.target.value })}
                      className="rounded-xl border border-midnight/15 px-3 py-2 font-mono"
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="Slide Order"
                      value={newSlide.sort_order}
                      onChange={(e) => setNewSlide({ ...newSlide, sort_order: e.target.value })}
                      className="rounded-xl border border-midnight/15 px-3 py-2 font-mono"
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Supporting description..."
                    value={newSlide.description}
                    onChange={(e) => setNewSlide({ ...newSlide, description: e.target.value })}
                    className="w-full rounded-xl border border-midnight/15 px-3 py-2 text-xs"
                  />
                  <div className="grid gap-3 sm:grid-cols-3 text-xs">
                    <select
                      value={newSlide.target_type}
                      onChange={(e) =>
                        setNewSlide({
                          ...newSlide,
                          target_type: e.target.value,
                          target_value: e.target.value === 'category' ? 'all' : '',
                        })
                      }
                      className="rounded-xl border border-midnight/15 px-3 py-2"
                    >
                      <option value="category">Link to Category</option>
                      <option value="product">Link to Menu Product</option>
                      <option value="url">Custom Path / URL</option>
                    </select>

                    {newSlide.target_type === 'category' ? (
                      <select
                        value={newSlide.target_value}
                        onChange={(e) =>
                          setNewSlide({ ...newSlide, target_value: e.target.value })
                        }
                        className="rounded-xl border border-midnight/15 px-3 py-2"
                      >
                        <option value="all">All Menu</option>
                        {(dashboard?.categories || []).map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    ) : newSlide.target_type === 'product' ? (
                      <select
                        required
                        value={newSlide.target_value}
                        onChange={(e) => {
                          const prod = (dashboard?.menuItems || []).find(
                            (m) => m.id === e.target.value
                          );
                          setNewSlide({
                            ...newSlide,
                            target_value: e.target.value,
                            image_url: newSlide.image_url || prod?.image_url || '',
                            headline: newSlide.headline || prod?.name || '',
                            price_label:
                              newSlide.price_label || (prod ? `₹${prod.price}` : ''),
                          });
                        }}
                        className="rounded-xl border border-midnight/15 px-3 py-2"
                      >
                        <option value="">Select Product...</option>
                        {(dashboard?.menuItems || []).map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} (₹{m.price})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        required
                        placeholder="Destination (e.g. /menu)"
                        value={newSlide.target_value}
                        onChange={(e) =>
                          setNewSlide({ ...newSlide, target_value: e.target.value })
                        }
                        className="rounded-xl border border-midnight/15 px-3 py-2"
                      />
                    )}

                    <input
                      placeholder="Button Text (EXPLORE MENU)"
                      value={newSlide.cta_text}
                      onChange={(e) => setNewSlide({ ...newSlide, cta_text: e.target.value })}
                      className="rounded-xl border border-midnight/15 px-3 py-2"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      required
                      placeholder="Slide Image URL (or upload from device)"
                      value={newSlide.image_url}
                      onChange={(e) => setNewSlide({ ...newSlide, image_url: e.target.value })}
                      className="flex-1 min-w-[200px] rounded-xl border border-midnight/15 px-3 py-2 text-xs"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-midnight/20 px-4 py-2 text-xs font-medium hover:bg-ivory">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Upload Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleImageFileUpload(e.target.files?.[0], (url) =>
                            setNewSlide((s) => ({ ...s, image_url: url }))
                          )
                        }
                      />
                    </label>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-full bg-midnight px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-champagne hover:bg-emerald-brand hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Slide</span>
                  </button>
                </form>

                {/* Existing Slides List */}
                <div className="grid gap-4 md:grid-cols-2">
                  {(dashboard?.slides || []).map((slide) => {
                    const edit = slideEdits[slide.id] || {};
                    return (
                      <div
                        key={slide.id}
                        className="rounded-2xl border border-midnight/10 bg-white p-4 shadow-sm space-y-3"
                      >
                        <div className="relative h-36 overflow-hidden rounded-xl bg-midnight">
                          <img
                            src={edit.image_url ?? slide.image_url}
                            alt={slide.headline}
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute top-2 right-2 flex gap-1.5">
                            <button
                              type="button"
                              onClick={async () => {
                                await api.adminUpdateSlide(token, slide.id, {
                                  is_active: !slide.is_active,
                                });
                                fetchDashboard();
                              }}
                              className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase ${
                                slide.is_active
                                  ? 'bg-emerald-brand text-white'
                                  : 'bg-midnight/80 text-ivory'
                              }`}
                            >
                              {slide.is_active ? 'Active' : 'Disabled'}
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                if (!window.confirm(`Delete slide "${slide.headline}"?`)) return;
                                await api.adminDeleteSlide(token, slide.id);
                                fetchDashboard();
                              }}
                              className="flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-white hover:bg-red-700"
                              aria-label="Delete slide"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid gap-2 sm:grid-cols-2 text-xs">
                          <input
                            value={edit.headline ?? slide.headline}
                            onChange={(e) =>
                              setSlideEdits((p) => ({
                                ...p,
                                [slide.id]: { ...p[slide.id], headline: e.target.value },
                              }))
                            }
                            placeholder="Headline"
                            className="rounded-lg border border-midnight/15 px-2.5 py-1.5 font-semibold"
                          />
                          <div className="flex gap-2">
                            <input
                              value={edit.price_label ?? slide.price_label ?? ''}
                              onChange={(e) =>
                                setSlideEdits((p) => ({
                                  ...p,
                                  [slide.id]: { ...p[slide.id], price_label: e.target.value },
                                }))
                              }
                              placeholder="Price/Offer"
                              className="flex-1 rounded-lg border border-midnight/15 px-2.5 py-1.5 font-mono"
                            />
                            <input
                              type="number"
                              min={0}
                              value={edit.sort_order ?? slide.sort_order ?? 0}
                              onChange={(e) =>
                                setSlideEdits((p) => ({
                                  ...p,
                                  [slide.id]: { ...p[slide.id], sort_order: e.target.value },
                                }))
                              }
                              className="w-16 rounded-lg border border-midnight/15 px-2 py-1.5 font-mono"
                              title="Slide order"
                            />
                          </div>
                        </div>

                        <textarea
                          rows={2}
                          value={edit.description ?? slide.description ?? ''}
                          onChange={(e) =>
                            setSlideEdits((p) => ({
                              ...p,
                              [slide.id]: { ...p[slide.id], description: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-midnight/15 px-2.5 py-1.5 text-xs"
                        />

                        {slideEdits[slide.id] && (
                          <button
                            type="button"
                            onClick={async () => {
                              const payload = { ...slideEdits[slide.id] };
                              if (payload.sort_order !== undefined) {
                                payload.sort_order = Number(payload.sort_order);
                              }
                              if (payload.price_label !== undefined) {
                                payload.price_label = payload.price_label.trim() || null;
                              }
                              await api.adminUpdateSlide(token, slide.id, payload);
                              setSlideEdits((prev) => {
                                const next = { ...prev };
                                delete next[slide.id];
                                return next;
                              });
                              notify('Slide updated.');
                              fetchDashboard();
                            }}
                            className="w-full rounded-full bg-midnight py-2 text-xs font-semibold uppercase tracking-wider text-champagne hover:bg-emerald-brand hover:text-white"
                          >
                            Save Slide Changes
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* F. OFFERS & ANNOUNCEMENTS */}
        {activeTab === 'announcements' && (
          <div className="space-y-6">
            <form
              onSubmit={handleCreateAnnouncement}
              className="rounded-2xl border border-midnight/10 bg-white p-5 shadow-sm space-y-3"
            >
              <h2 className="font-display text-xl font-semibold text-midnight">
                Create Offer / Announcement
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  placeholder="Announcement Title"
                  value={newAnnouncement.title}
                  onChange={(e) =>
                    setNewAnnouncement({ ...newAnnouncement, title: e.target.value })
                  }
                  className="rounded-xl border border-midnight/15 px-3 py-2 text-xs"
                />
                <input
                  placeholder="Offer Details (e.g. Flat ₹30 off on Pizza Studio)"
                  value={newAnnouncement.offer_details}
                  onChange={(e) =>
                    setNewAnnouncement({ ...newAnnouncement, offer_details: e.target.value })
                  }
                  className="rounded-xl border border-midnight/15 px-3 py-2 text-xs"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Short description..."
                value={newAnnouncement.description}
                onChange={(e) =>
                  setNewAnnouncement({ ...newAnnouncement, description: e.target.value })
                }
                className="w-full rounded-xl border border-midnight/15 px-3 py-2 text-xs"
              />
              <div className="flex flex-wrap gap-3 items-center">
                <input
                  placeholder="Image URL"
                  value={newAnnouncement.image_url}
                  onChange={(e) =>
                    setNewAnnouncement({ ...newAnnouncement, image_url: e.target.value })
                  }
                  className="flex-1 min-w-[200px] rounded-xl border border-midnight/15 px-3 py-2 text-xs"
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-midnight/20 px-4 py-2 text-xs font-medium hover:bg-ivory">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleImageFileUpload(e.target.files?.[0], (url) =>
                        setNewAnnouncement((a) => ({ ...a, image_url: url }))
                      )
                    }
                  />
                </label>
                <input
                  type="datetime-local"
                  value={newAnnouncement.expires_at}
                  onChange={(e) =>
                    setNewAnnouncement({ ...newAnnouncement, expires_at: e.target.value })
                  }
                  className="rounded-xl border border-midnight/15 px-3 py-2 text-xs"
                />
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={newAnnouncement.show_as_popup}
                    onChange={(e) =>
                      setNewAnnouncement({ ...newAnnouncement, show_as_popup: e.target.checked })
                    }
                  />
                  <span>Show as Popup</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={newAnnouncement.show_in_ticker}
                    onChange={(e) =>
                      setNewAnnouncement({ ...newAnnouncement, show_in_ticker: e.target.checked })
                    }
                  />
                  <span>Show in Scrolling Ticker</span>
                </label>
              </div>
              <button
                type="submit"
                className="rounded-full bg-midnight px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-champagne"
              >
                Publish Announcement
              </button>
            </form>

            <div className="grid gap-4 sm:grid-cols-2">
              {(dashboard?.announcements || []).map((ann) => (
                <div
                  key={ann.id}
                  className="rounded-2xl border border-midnight/10 bg-white p-4 shadow-sm space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-midnight">
                      {ann.title}
                    </h3>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await api.adminUpdateAnnouncement(token, ann.id, {
                            is_active: !ann.is_active,
                          });
                          fetchDashboard();
                        }}
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                          ann.is_active
                            ? 'bg-emerald-brand/15 text-emerald-brand'
                            : 'bg-midnight/10 text-midnight/50'
                        }`}
                      >
                        {ann.is_active ? 'Active' : 'Paused'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await api.adminDeleteAnnouncement(token, ann.id);
                          fetchDashboard();
                        }}
                        className="text-red-500 hover:text-red-700"
                        aria-label="Delete announcement"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  {ann.offer_details && (
                    <p className="font-mono text-xs text-emerald-brand">{ann.offer_details}</p>
                  )}
                  <p className="text-xs text-midnight/70">{ann.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* G. FEEDBACK MANAGEMENT */}
        {activeTab === 'feedback' && (
          <div className="space-y-5">
            <div className="flex items-center gap-6 rounded-2xl border border-midnight/10 bg-white p-5 shadow-sm">
              <div>
                <p className="font-mono text-xs uppercase text-midnight/60">Average Rating</p>
                <p className="font-display text-3xl font-semibold text-midnight">
                  {avgRating} / 5
                </p>
              </div>
              <div>
                <p className="font-mono text-xs uppercase text-midnight/60">Total Reviews</p>
                <p className="font-display text-3xl font-semibold text-midnight">
                  {feedbackList.length}
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {feedbackList.map((fb) => (
                <div
                  key={fb.id}
                  className="rounded-2xl border border-midnight/10 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-midnight">
                      {fb.order_code || fb.order_id}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < fb.rating
                              ? 'fill-champagne text-midnight'
                              : 'text-midnight/20'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  {(fb.food_quality_rating || fb.ordering_experience_rating) && (
                    <p className="mt-1.5 font-mono text-[11px] text-midnight/60">
                      Food: {fb.food_quality_rating || '-'}★ • Ordering:{' '}
                      {fb.ordering_experience_rating || '-'}★
                    </p>
                  )}
                  {fb.review && (
                    <p className="mt-2.5 text-sm text-midnight/80">{fb.review}</p>
                  )}
                  <p className="mt-2 text-[11px] text-midnight/50">
                    {formatDateTimeIST(fb.created_at)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* H. SETTINGS & OWNER ADMIN MANAGEMENT */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            {adminInfo.role === 'OWNER' && (
              <form
                onSubmit={handleSaveStoreConfig}
                className="rounded-2xl border border-midnight/10 bg-white p-6 shadow-sm space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-midnight/10 pb-4">
                  <div className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-emerald-brand" />
                    <div>
                      <h2 className="font-display text-2xl font-semibold text-midnight">
                        Store Contact &amp; Ordering Schedule (IST)
                      </h2>
                      <p className="text-xs text-midnight/65">
                        All schedule rules are enforced server-side in Asia/Kolkata (IST).
                      </p>
                    </div>
                  </div>
                  {dashboard?.schedule?.statusBanner && (
                    <span className="rounded-full bg-midnight px-3.5 py-1.5 font-mono text-[11px] text-champagne">
                      {dashboard.schedule.state}: {dashboard.schedule.serverHHMM_IST} IST
                    </span>
                  )}
                </div>

                {/* 1. Business Contact Number & 5. Ordering Open/Closed Status */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block space-y-1.5 rounded-xl border border-midnight/10 bg-ivory/40 p-4 text-xs">
                    <span className="font-semibold uppercase tracking-wider text-midnight/80">
                      1. Business Contact Number
                    </span>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={storeConfigForm.contact_phone}
                      onChange={(e) =>
                        setStoreConfigForm({
                          ...storeConfigForm,
                          contact_phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                        })
                      }
                      className="w-full rounded-xl border border-midnight/15 bg-white px-3 py-2.5 font-mono text-sm text-midnight"
                    />
                  </label>

                  <div className="flex items-center justify-between rounded-xl border border-midnight/10 bg-ivory/40 p-4 text-xs">
                    <div>
                      <p className="font-semibold uppercase tracking-wider text-midnight/80">
                        5. Ordering Open/Closed Status
                      </p>
                      <p className="mt-1 text-midnight/65">
                        {storeConfigForm.ordering_enabled
                          ? 'Store is accepting orders within scheduled hours.'
                          : 'Ordering is manually paused.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setStoreConfigForm((prev) => ({
                          ...prev,
                          ordering_enabled: !prev.ordering_enabled,
                        }))
                      }
                      className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                        storeConfigForm.ordering_enabled
                          ? 'bg-emerald-brand text-white'
                          : 'bg-red-600 text-white'
                      }`}
                    >
                      {storeConfigForm.ordering_enabled ? 'OPEN' : 'CLOSED'}
                    </button>
                  </div>
                </div>

                {/* 2. Ordering Start Time, 3. Advance-Order Deadline, 4. Delivery Window */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
                  <label className="space-y-1.5 rounded-xl border border-midnight/10 bg-ivory/40 p-4">
                    <span className="font-semibold uppercase tracking-wider text-midnight/80">
                      2. Ordering Start Time
                    </span>
                    <input
                      type="time"
                      required
                      value={storeConfigForm.order_start_time}
                      onChange={(e) =>
                        setStoreConfigForm({ ...storeConfigForm, order_start_time: e.target.value })
                      }
                      className="w-full rounded-xl border border-midnight/15 bg-white px-3 py-2 font-mono text-sm text-midnight"
                    />
                  </label>

                  <label className="space-y-1.5 rounded-xl border border-midnight/10 bg-ivory/40 p-4">
                    <span className="font-semibold uppercase tracking-wider text-midnight/80">
                      3. Advance-Order Deadline
                    </span>
                    <input
                      type="time"
                      required
                      value={storeConfigForm.advance_order_deadline}
                      onChange={(e) =>
                        setStoreConfigForm({
                          ...storeConfigForm,
                          advance_order_deadline: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-midnight/15 bg-white px-3 py-2 font-mono text-sm text-midnight"
                    />
                  </label>

                  <label className="space-y-1.5 rounded-xl border border-midnight/10 bg-ivory/40 p-4">
                    <span className="font-semibold uppercase tracking-wider text-midnight/80">
                      Ordering Close Time
                    </span>
                    <input
                      type="time"
                      required
                      value={storeConfigForm.ordering_close_time}
                      onChange={(e) =>
                        setStoreConfigForm({
                          ...storeConfigForm,
                          ordering_close_time: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-midnight/15 bg-white px-3 py-2 font-mono text-sm text-midnight"
                    />
                  </label>

                  <div className="space-y-1.5 rounded-xl border border-midnight/10 bg-ivory/40 p-4">
                    <span className="font-semibold uppercase tracking-wider text-midnight/80">
                      4. Delivery Window
                    </span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="time"
                        required
                        value={storeConfigForm.delivery_window_start}
                        onChange={(e) =>
                          setStoreConfigForm({
                            ...storeConfigForm,
                            delivery_window_start: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-midnight/15 bg-white px-2 py-2 font-mono text-xs text-midnight"
                      />
                      <span>–</span>
                      <input
                        type="time"
                        required
                        value={storeConfigForm.delivery_window_end}
                        onChange={(e) =>
                          setStoreConfigForm({
                            ...storeConfigForm,
                            delivery_window_end: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-midnight/15 bg-white px-2 py-2 font-mono text-xs text-midnight"
                      />
                    </div>
                  </div>
                </div>

                {/* 6. Homepage Announcements shortcut + Save */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('announcements')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-midnight/20 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-midnight hover:bg-ivory"
                  >
                    <Megaphone className="h-3.5 w-3.5 text-emerald-brand" />
                    <span>6. Manage Homepage Announcements</span>
                  </button>

                  <button
                    type="submit"
                    className="rounded-full bg-midnight px-7 py-3 text-xs font-semibold uppercase tracking-wider text-champagne shadow-editorial hover:bg-emerald-brand hover:text-white"
                  >
                    Save Store Settings
                  </button>
                </div>
              </form>
            )}

            {adminInfo.role === 'OWNER' && (
              <div className="rounded-2xl border border-midnight/10 bg-white p-6 shadow-sm space-y-5">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-emerald-brand" />
                  <h2 className="font-display text-2xl font-semibold text-midnight">
                    Admin Accounts (Owner Control)
                  </h2>
                </div>

                <form onSubmit={handleCreateAdminAccount} className="space-y-3 border-b border-midnight/10 pb-5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      required
                      placeholder="New admin username"
                      value={newAdmin.username}
                      onChange={(e) => setNewAdmin({ ...newAdmin, username: e.target.value })}
                      className="rounded-xl border border-midnight/15 px-3 py-2 text-xs"
                    />
                    <input
                      required
                      type="password"
                      minLength={8}
                      placeholder="Password (min 8 chars)"
                      value={newAdmin.password}
                      onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                      className="rounded-xl border border-midnight/15 px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs">
                    {PERMISSION_KEYS.map((key) => (
                      <label key={key} className="inline-flex items-center gap-1.5 capitalize">
                        <input
                          type="checkbox"
                          checked={Boolean(newAdmin.permissions[key])}
                          onChange={(e) =>
                            setNewAdmin((prev) => ({
                              ...prev,
                              permissions: {
                                ...prev.permissions,
                                [key]: e.target.checked,
                              },
                            }))
                          }
                        />
                        <span>{key}</span>
                      </label>
                    ))}
                  </div>
                  <button
                    type="submit"
                    className="rounded-full bg-midnight px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-champagne"
                  >
                    Create Admin Account
                  </button>
                </form>

                <div className="space-y-3">
                  {(dashboard?.accounts || []).map((acc) => (
                    <div
                      key={acc.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-midnight/10 bg-ivory/50 p-4 text-xs"
                    >
                      <div>
                        <p className="font-mono font-semibold text-midnight">
                          {acc.username}{' '}
                          <span className="ml-1 rounded-full bg-midnight px-2 py-0.5 text-[10px] text-champagne">
                            {acc.role}
                          </span>
                        </p>
                        {acc.role !== 'OWNER' && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {PERMISSION_KEYS.map((key) => (
                              <label key={key} className="inline-flex items-center gap-1 capitalize">
                                <input
                                  type="checkbox"
                                  checked={Boolean(acc.permissions?.[key])}
                                  onChange={async (e) => {
                                    await api.adminUpdateAccount(token, acc.id, {
                                      permissions: {
                                        ...acc.permissions,
                                        [key]: e.target.checked,
                                      },
                                    });
                                    fetchDashboard();
                                  }}
                                />
                                <span>{key}</span>
                              </label>
                            ))}
                          </div>
                        )}
                      </div>

                      {acc.role !== 'OWNER' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await api.adminUpdateAccount(token, acc.id, {
                              is_active: !acc.is_active,
                            });
                            fetchDashboard();
                          }}
                          className={`rounded-full px-3.5 py-1.5 font-semibold uppercase ${
                            acc.is_active
                              ? 'bg-emerald-brand/15 text-emerald-brand'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {acc.is_active ? 'Active' : 'Revoked'}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-midnight/10 bg-white shadow-sm">
              <div className="flex items-center gap-2 border-b border-midnight/10 px-5 py-4">
                <Activity className="h-4 w-4 text-emerald-brand" />
                <h3 className="font-display text-lg font-semibold text-midnight">
                  Admin Activity Logs
                </h3>
              </div>
              <ul className="divide-y divide-midnight/8">
                {(dashboard?.logs || []).map((log) => (
                  <li
                    key={log.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs"
                  >
                    <div>
                      <span className="font-mono font-semibold text-midnight">
                        {log.action}
                      </span>{' '}
                      <span className="text-midnight/65">
                        by {log.admin_username}
                        {log.target_id ? ` • ${log.target_id}` : ''}
                      </span>
                    </div>
                    <span className="font-mono text-midnight/50">
                      {formatDateTimeIST(log.created_at)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
