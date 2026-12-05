const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const { headers = {}, ...restOptions } = options;
  const res = await fetch(`${API_BASE}${path}`, {
    ...restOptions,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || data.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  // Public
  fetchPublicConfig: () => request('/public/config'),
  fetchMenu: () => request('/menu'),

  // Orders & Feedback
  placeOrder: (payload) =>
    request('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  lookupOrdersByMobile: (mobile) =>
    request(`/orders/lookup?mobile=${encodeURIComponent(mobile)}`),

  submitFeedback: (payload) =>
    request('/feedback', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Admin Auth & Dashboard
  adminLogin: (username, password) =>
    request('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  adminGetDashboard: (token, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/admin/dashboard${qs ? `?${qs}` : ''}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  // Admin Orders
  adminMarkPaid: (token, orderUuid) =>
    request(`/admin/orders/${orderUuid}/mark-paid`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    }),

  adminUpdateOrderStatus: (token, orderUuid, order_status) =>
    request(`/admin/orders/${orderUuid}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ order_status }),
    }),

  adminResetTodayOrders: (token) =>
    request('/admin/orders/reset-today', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }),

  // Admin Menu
  adminCreateMenuItem: (token, payload) =>
    request('/admin/menu', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),

  adminUpdateMenuItem: (token, itemId, updates) =>
    request(`/admin/menu/${itemId}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(updates),
    }),

  adminDeleteMenuItem: (token, itemId) =>
    request(`/admin/menu/${itemId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }),

  // Admin Categories
  adminUpsertCategory: (token, payload) =>
    request('/admin/categories', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),

  // Admin Homepage & Store Schedule Settings
  adminUpdateHomepage: (token, value) =>
    request('/admin/settings/homepage', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(value),
    }),

  adminUpdateStoreConfig: (token, value) =>
    request('/admin/settings/store', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(value),
    }),

  // Owner Hero Slideshow CRUD
  adminCreateSlide: (token, payload) =>
    request('/admin/slides', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),

  adminUpdateSlide: (token, id, updates) =>
    request(`/admin/slides/${id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(updates),
    }),

  adminDeleteSlide: (token, id) =>
    request(`/admin/slides/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }),

  // Admin Announcements
  adminCreateAnnouncement: (token, payload) =>
    request('/admin/announcements', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),

  adminUpdateAnnouncement: (token, id, updates) =>
    request(`/admin/announcements/${id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(updates),
    }),

  adminDeleteAnnouncement: (token, id) =>
    request(`/admin/announcements/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }),

  // Admin Image Upload (base64 data URL -> Supabase Storage or validated URL)
  adminUploadImage: (token, payload) =>
    request('/admin/upload-image', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),

  // Owner-only Admin Account Management
  adminListAccounts: (token) =>
    request('/admin/accounts', {
      headers: { Authorization: `Bearer ${token}` },
    }),

  adminCreateAccount: (token, payload) =>
    request('/admin/accounts', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),

  adminUpdateAccount: (token, id, updates) =>
    request(`/admin/accounts/${id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(updates),
    }),

  adminCreateBackup: (token) =>
    request('/admin/backup', {
      headers: { Authorization: `Bearer ${token}` },
    }),
};
