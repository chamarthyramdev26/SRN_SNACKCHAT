import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { getSupabaseAdmin } from '../config/supabase.js';

export async function requireAdminAuth(req, res, next) {
  try {
    if (!env.adminJwtSecret || env.adminJwtSecret.length < 32) {
      return res.status(503).json({ error: 'Admin authentication is not configured.' });
    }

    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (!token) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const decoded = jwt.verify(token, env.adminJwtSecret);
    const supabase = getSupabaseAdmin();
    const { data: adminAccount, error } = await supabase
      .from('admin_accounts')
      .select('id, username, role, permissions, is_active')
      .eq('id', decoded.sub)
      .single();

    if (error || !adminAccount || !adminAccount.is_active) {
      return res.status(401).json({ error: 'Invalid or inactive admin session.' });
    }

    req.admin = adminAccount;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired admin token.' });
  }
}

export function requirePermission(sectionKey) {
  return (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (req.admin.role === 'OWNER') {
      return next();
    }
    if (req.admin.permissions && req.admin.permissions[sectionKey] === true) {
      return next();
    }
    return res.status(403).json({
      error: `Access denied. Missing "${sectionKey}" permission.`,
    });
  };
}

export function requireOwner(req, res, next) {
  if (!req.admin) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (req.admin.role !== 'OWNER') {
    return res.status(403).json({
      error: 'Owner privileges required for this action.',
    });
  }
  return next();
}
