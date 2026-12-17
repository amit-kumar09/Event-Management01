import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import express from 'express';
import rateLimit from 'express-rate-limit';
import {db} from '../db.ts';
import {
  clearAuthCookie,
  requireAdmin,
  requireAuth,
  setAuthCookie,
  signToken,
  verifyCsrfForCookies,
  type AuthenticatedRequest,
} from '../middleware/auth.ts';
import {uploadImage} from '../middleware/upload.ts';

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {error: 'Too many authentication attempts. Please wait a few minutes.'},
});

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidMobile(mobile: string): boolean {
  return /^[6-9]\d{9}$/.test(mobile.replace(/\s+/g, ''));
}

function isSafeImageUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('/uploads/') || url.startsWith('/src/assets/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizePositiveInt(val: unknown, fallback = 0): number {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.round(n);
}

function parseJsonArray<T = string>(raw: string | null | undefined): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function formatService(row: Record<string, unknown>) {
  return {
    ...row,
    features: parseJsonArray<string>(row.features as string),
    isActive: Boolean(row.isActive),
    isArchived: Boolean(row.isArchived),
  };
}

function formatPackage(row: Record<string, unknown>) {
  const includedIds = parseJsonArray<number>(row.includedServiceIds as string);
  let includedServices: Array<{id: number; name: string; nameHi: string; price: number}> = [];
  if (includedIds.length > 0) {
    const placeholders = includedIds.map(() => '?').join(',');
    includedServices = db
      .prepare(`SELECT id, name, nameHi, price FROM services WHERE id IN (${placeholders})`)
      .all(...includedIds) as Array<{id: number; name: string; nameHi: string; price: number}>;
  }
  return {
    ...row,
    includedServiceIds: includedIds,
    includedServices,
    highlights: parseJsonArray<string>(row.highlights as string),
    isSamplePrice: Boolean(row.isSamplePrice),
    isActive: Boolean(row.isActive),
    isArchived: Boolean(row.isArchived),
  };
}

function calcDaysInclusive(start: string, end: string): number {
  const s = new Date(start + 'T00:00:00Z');
  const e = new Date(end + 'T00:00:00Z');
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;
  const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  return diff + 1;
}

function checkServiceAvailability(serviceId: number, startDate: string, endDate: string, excludeBookingId?: number): {ok: boolean; activeCount: number; capacity: number} {
  const service = db.prepare('SELECT id, capacity, isActive, isArchived FROM services WHERE id = ?').get(serviceId) as
    | {id: number; capacity: number; isActive: number; isArchived: number}
    | undefined;
  if (!service || !service.isActive || service.isArchived) {
    return {ok: false, activeCount: 0, capacity: 0};
  }
  let sql = `
    SELECT COUNT(*) as cnt FROM bookings
    WHERE serviceId = ?
      AND bookingStatus IN ('Confirmed', 'In Progress')
      AND eventStartDate <= ?
      AND eventEndDate >= ?
  `;
  const params: Array<string | number> = [serviceId, endDate, startDate];
  if (excludeBookingId) {
    sql += ' AND id != ?';
    params.push(excludeBookingId);
  }
  const row = db.prepare(sql).get(...params) as {cnt: number};
  return {
    ok: row.cnt < service.capacity,
    activeCount: row.cnt,
    capacity: service.capacity,
  };
}

router.use(verifyCsrfForCookies);

// ========================
// 1. AUTHENTICATION ROUTES
// ========================

router.get('/auth/admin-status', (_req, res) => {
  const envConfigured = Boolean(process.env.ADMIN_INITIAL_PASSWORD && process.env.ADMIN_INITIAL_PASSWORD.trim().length > 0);
  const existingAdmin = db.prepare("SELECT id, email FROM users WHERE role = 'admin' LIMIT 1").get() as {id: number; email: string} | undefined;
  res.json({
    needsAdminSetup: !envConfigured && !existingAdmin,
    adminEmailHint: process.env.ADMIN_EMAIL || existingAdmin?.email || 'admin@sktenthouse.in',
  });
});

router.post('/auth/admin-bootstrap', authLimiter, async (req, res) => {
  try {
    const envConfigured = Boolean(process.env.ADMIN_INITIAL_PASSWORD && process.env.ADMIN_INITIAL_PASSWORD.trim().length > 0);
    const existingAdmin = db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get();
    if (envConfigured || existingAdmin) {
      return res.status(403).json({error: 'Admin account has already been configured.'});
    }

    const fullName = String(req.body.fullName || 'ChandraBhan Nishad').trim();
    const mobile = String(req.body.mobile || '7016948282').trim();
    const email = String(req.body.email || process.env.ADMIN_EMAIL || 'admin@sktenthouse.in').trim().toLowerCase();
    const password = String(req.body.password || '');
    const confirmPassword = String(req.body.confirmPassword || '');

    if (!isValidEmail(email)) {
      return res.status(400).json({error: 'Please enter a valid admin email address.'});
    }
    if (password.length < 6) {
      return res.status(400).json({error: 'Admin password must be at least 6 characters.'});
    }
    if (password !== confirmPassword) {
      return res.status(400).json({error: 'Passwords do not match.'});
    }

    const duplicate = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (duplicate) {
      return res.status(409).json({error: 'Email is already registered.'});
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const info = db
      .prepare(`
        INSERT INTO users (fullName, mobile, email, passwordHash, role, address, isActive)
        VALUES (?, ?, ?, ?, 'admin', 'Khampur Bijhuri, Sultanpur, UP', 1)
      `)
      .run(fullName, mobile, email, passwordHash);

    const adminUser = db
      .prepare('SELECT id, fullName, mobile, email, role, address, profileImage, isActive FROM users WHERE id = ?')
      .get(info.lastInsertRowid) as {id: number; fullName: string; mobile: string; email: string; role: 'admin'; address: string; profileImage: string; isActive: number};

    const token = signToken({userId: adminUser.id, role: 'admin', email: adminUser.email});
    setAuthCookie(res, token);
    return res.status(201).json({user: adminUser, token});
  } catch (err) {
    console.error('Admin bootstrap error:', err);
    return res.status(500).json({error: 'Unable to complete admin setup.'});
  }
});

router.post('/auth/register', authLimiter, async (req, res) => {
  try {
    const fullName = String(req.body.fullName || '').trim();
    const mobile = String(req.body.mobile || '').trim().replace(/\s+/g, '');
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const confirmPassword = String(req.body.confirmPassword || '');

    if (fullName.length < 2) {
      return res.status(400).json({error: 'Please enter your full name.'});
    }
    if (!isValidMobile(mobile)) {
      return res.status(400).json({error: 'Please enter a valid 10-digit Indian mobile number.'});
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({error: 'Please enter a valid email address.'});
    }
    if (password.length < 6) {
      return res.status(400).json({error: 'Password must be at least 6 characters.'});
    }
    if (password !== confirmPassword) {
      return res.status(400).json({error: 'Password and Confirm Password do not match.'});
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return res.status(409).json({error: 'An account with this email already exists.'});
    }

    const passwordHash = await bcrypt.hash(password, 10);
    // Role is strictly forced to 'customer' — never allow public admin registration
    const result = db
      .prepare(`
        INSERT INTO users (fullName, mobile, email, passwordHash, role, isActive)
        VALUES (?, ?, ?, ?, 'customer', 1)
      `)
      .run(fullName, mobile, email, passwordHash);

    const user = db
      .prepare('SELECT id, fullName, mobile, email, role, address, profileImage, isActive FROM users WHERE id = ?')
      .get(result.lastInsertRowid) as {id: number; fullName: string; mobile: string; email: string; role: 'customer'; address: string; profileImage: string; isActive: number};

    const token = signToken({userId: user.id, role: 'customer', email: user.email});
    setAuthCookie(res, token);
    return res.status(201).json({user, token});
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({error: 'Registration failed. Please try again.'});
  }
});

router.post('/auth/login', authLimiter, async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const portal = req.body.portal === 'admin' ? 'admin' : 'customer';

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({error: 'Email and password are required.'});
    }

    // Check configured process.env admin override first when logging into admin portal
    const envAdminEmail = (process.env.ADMIN_EMAIL || 'admin@sktenthouse.in').trim().toLowerCase();
    const envAdminPass = process.env.ADMIN_INITIAL_PASSWORD?.trim();
    if (portal === 'admin' && envAdminPass && email === envAdminEmail) {
      if (password !== envAdminPass) {
        return res.status(401).json({error: 'Invalid administrator credentials.'});
      }
      let adminUser = db
        .prepare('SELECT id, fullName, mobile, email, role, address, profileImage, isActive FROM users WHERE email = ?')
        .get(envAdminEmail) as {id: number; fullName: string; mobile: string; email: string; role: 'admin' | 'customer'; address: string; profileImage: string; isActive: number} | undefined;
      if (!adminUser) {
        const hash = await bcrypt.hash(envAdminPass, 10);
        const info = db
          .prepare(`INSERT INTO users (fullName, mobile, email, passwordHash, role, address, isActive) VALUES (?, ?, ?, ?, 'admin', 'Khampur Bijhuri, Sultanpur, UP', 1)`)
          .run('ChandraBhan Nishad', '7016948282', envAdminEmail, hash);
        adminUser = db
          .prepare('SELECT id, fullName, mobile, email, role, address, profileImage, isActive FROM users WHERE id = ?')
          .get(info.lastInsertRowid) as typeof adminUser;
      }
      if (!adminUser || adminUser.role !== 'admin') {
        return res.status(403).json({error: 'Administrator access denied.'});
      }
      const token = signToken({userId: adminUser.id, role: 'admin', email: adminUser.email});
      setAuthCookie(res, token);
      return res.json({user: adminUser, token});
    }

    const userRow = db
      .prepare('SELECT id, fullName, mobile, email, passwordHash, role, address, profileImage, isActive FROM users WHERE email = ?')
      .get(email) as {
      id: number;
      fullName: string;
      mobile: string;
      email: string;
      passwordHash: string;
      role: 'customer' | 'admin';
      address: string;
      profileImage: string;
      isActive: number;
    } | undefined;

    if (!userRow) {
      return res.status(401).json({error: 'Invalid email or password.'});
    }
    if (!userRow.isActive) {
      return res.status(403).json({error: 'Your account has been deactivated. Contact S.K Tent House.'});
    }
    if (portal === 'admin' && userRow.role !== 'admin') {
      return res.status(403).json({error: 'Please use Customer Login for customer accounts.'});
    }

    const valid = await bcrypt.compare(password, userRow.passwordHash);
    if (!valid) {
      return res.status(401).json({error: 'Invalid email or password.'});
    }

    const safeUser = {
      id: userRow.id,
      fullName: userRow.fullName,
      mobile: userRow.mobile,
      email: userRow.email,
      role: userRow.role,
      address: userRow.address,
      profileImage: userRow.profileImage,
      isActive: userRow.isActive,
    };
    const token = signToken({userId: safeUser.id, role: safeUser.role, email: safeUser.email});
    setAuthCookie(res, token);
    return res.json({user: safeUser, token});
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({error: 'Sign in failed. Please try again.'});
  }
});

router.post('/auth/logout', (_req, res) => {
  clearAuthCookie(res);
  return res.json({success: true});
});

router.get('/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
  return res.json({user: req.user});
});

router.patch('/auth/change-password', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const currentPassword = String(req.body.currentPassword || '');
    const newPassword = String(req.body.newPassword || '');
    const confirmPassword = String(req.body.confirmPassword || '');

    if (!currentPassword || newPassword.length < 6) {
      return res.status(400).json({error: 'Current password and new password (min 6 chars) are required.'});
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({error: 'New password and confirmation do not match.'});
    }

    const row = db.prepare('SELECT passwordHash FROM users WHERE id = ?').get(req.user!.id) as {passwordHash: string};
    const ok = await bcrypt.compare(currentPassword, row.passwordHash);
    if (!ok) {
      return res.status(400).json({error: 'Current password is incorrect.'});
    }

    const nextHash = await bcrypt.hash(newPassword, 10);
    db.prepare("UPDATE users SET passwordHash = ?, updatedAt = datetime('now') WHERE id = ?").run(nextHash, req.user!.id);
    return res.json({message: 'Password updated successfully.'});
  } catch (err) {
    console.error('Change password error:', err);
    return res.status(500).json({error: 'Could not update password.'});
  }
});

// ========================
// 2. SERVICES ROUTES
// ========================

router.get('/services', (req, res) => {
  const includeAll = req.query.all === 'true';
  const category = String(req.query.category || '').trim();
  const search = String(req.query.search || '').trim().toLowerCase();

  let sql = 'SELECT * FROM services WHERE isArchived = 0';
  const params: Array<string | number> = [];

  if (!includeAll) {
    sql += ' AND isActive = 1';
  }
  if (category && category !== 'All') {
    sql += ' AND category = ?';
    params.push(category);
  }
  sql += ' ORDER BY id ASC';

  let rows = db.prepare(sql).all(...params) as Array<Record<string, unknown>>;
  if (search) {
    rows = rows.filter(
      (r) =>
        String(r.name).toLowerCase().includes(search) ||
        String(r.nameHi).toLowerCase().includes(search) ||
        String(r.category).toLowerCase().includes(search) ||
        String(r.description).toLowerCase().includes(search)
    );
  }

  return res.json({services: rows.map(formatService)});
});

router.get('/services/:id', (req, res) => {
  const id = Number(req.params.id);
  const row = db.prepare('SELECT * FROM services WHERE id = ? AND isArchived = 0').get(id) as Record<string, unknown> | undefined;
  if (!row) {
    return res.status(404).json({error: 'Service not found.'});
  }
  return res.json({service: formatService(row)});
});

router.post('/services', requireAuth, requireAdmin, uploadImage.single('imageFile'), (req: AuthenticatedRequest, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const nameHi = String(req.body.nameHi || '').trim();
    const category = String(req.body.category || '').trim();
    const description = String(req.body.description || '').trim();
    const descriptionHi = String(req.body.descriptionHi || '').trim();
    const price = sanitizePositiveInt(req.body.price, -1);
    const capacity = Math.max(1, sanitizePositiveInt(req.body.capacity, 3));
    const isActive = req.body.isActive === 'false' || req.body.isActive === false ? 0 : 1;

    let features: string[] = [];
    if (Array.isArray(req.body.features)) {
      features = req.body.features.map((f: unknown) => String(f).trim()).filter(Boolean);
    } else if (typeof req.body.features === 'string') {
      try {
        const parsed = JSON.parse(req.body.features);
        features = Array.isArray(parsed) ? parsed.map(String) : req.body.features.split(',').map((s: string) => s.trim()).filter(Boolean);
      } catch {
        features = req.body.features.split(',').map((s: string) => s.trim()).filter(Boolean);
      }
    }

    let imageUrl = String(req.body.image || '').trim();
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    } else if (!isSafeImageUrl(imageUrl)) {
      return res.status(400).json({error: 'Invalid image URL.'});
    }

    if (!name || !category || !description || price < 0) {
      return res.status(400).json({error: 'Service name, category, description, and valid price are required.'});
    }

    const info = db
      .prepare(`
        INSERT INTO services (name, nameHi, category, description, descriptionHi, price, image, features, capacity, isActive)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(name, nameHi, category, description, descriptionHi, price, imageUrl, JSON.stringify(features), capacity, isActive);

    const created = db.prepare('SELECT * FROM services WHERE id = ?').get(info.lastInsertRowid) as Record<string, unknown>;
    return res.status(201).json({service: formatService(created)});
  } catch (err) {
    console.error('Create service error:', err);
    return res.status(500).json({error: 'Could not create service.'});
  }
});

router.put('/services/:id', requireAuth, requireAdmin, uploadImage.single('imageFile'), (req: AuthenticatedRequest, res) => {
  try {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM services WHERE id = ? AND isArchived = 0').get(id) as Record<string, unknown> | undefined;
    if (!existing) {
      return res.status(404).json({error: 'Service not found.'});
    }

    const name = String(req.body.name ?? existing.name).trim();
    const nameHi = String(req.body.nameHi ?? existing.nameHi).trim();
    const category = String(req.body.category ?? existing.category).trim();
    const description = String(req.body.description ?? existing.description).trim();
    const descriptionHi = String(req.body.descriptionHi ?? existing.descriptionHi).trim();
    const price = req.body.price !== undefined ? sanitizePositiveInt(req.body.price, -1) : Number(existing.price);
    const capacity = req.body.capacity !== undefined ? Math.max(1, sanitizePositiveInt(req.body.capacity, 1)) : Number(existing.capacity);
    const isActive =
      req.body.isActive !== undefined
        ? req.body.isActive === 'false' || req.body.isActive === false || req.body.isActive === 0
          ? 0
          : 1
        : Number(existing.isActive);

    let features = parseJsonArray<string>(existing.features as string);
    if (req.body.features !== undefined) {
      if (Array.isArray(req.body.features)) {
        features = req.body.features.map((f: unknown) => String(f).trim()).filter(Boolean);
      } else if (typeof req.body.features === 'string') {
        try {
          const parsed = JSON.parse(req.body.features);
          features = Array.isArray(parsed) ? parsed.map(String) : req.body.features.split(',').map((s: string) => s.trim()).filter(Boolean);
        } catch {
          features = req.body.features.split(',').map((s: string) => s.trim()).filter(Boolean);
        }
      }
    }

    let imageUrl = String(req.body.image ?? existing.image).trim();
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    } else if (!isSafeImageUrl(imageUrl)) {
      return res.status(400).json({error: 'Invalid image URL.'});
    }

    if (!name || !category || !description || price < 0) {
      return res.status(400).json({error: 'Invalid service fields.'});
    }

    db.prepare(`
      UPDATE services
      SET name = ?, nameHi = ?, category = ?, description = ?, descriptionHi = ?,
          price = ?, image = ?, features = ?, capacity = ?, isActive = ?, updatedAt = datetime('now')
      WHERE id = ?
    `).run(name, nameHi, category, description, descriptionHi, price, imageUrl, JSON.stringify(features), capacity, isActive, id);

    const updated = db.prepare('SELECT * FROM services WHERE id = ?').get(id) as Record<string, unknown>;
    return res.json({service: formatService(updated)});
  } catch (err) {
    console.error('Update service error:', err);
    return res.status(500).json({error: 'Could not update service.'});
  }
});

router.delete('/services/:id', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM services WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({error: 'Service not found.'});
  }
  const usedInBooking = db.prepare('SELECT COUNT(*) as cnt FROM bookings WHERE serviceId = ?').get(id) as {cnt: number};
  if (usedInBooking.cnt > 0) {
    db.prepare("UPDATE services SET isArchived = 1, isActive = 0, updatedAt = datetime('now') WHERE id = ?").run(id);
    return res.json({archived: true, message: 'Service archived to preserve past booking history.'});
  }
  db.prepare('DELETE FROM services WHERE id = ?').run(id);
  return res.json({deleted: true, message: 'Service deleted.'});
});

// ========================
// 3. PACKAGES ROUTES
// ========================

router.get('/packages', (req, res) => {
  const includeAll = req.query.all === 'true';
  let sql = 'SELECT * FROM packages WHERE isArchived = 0';
  if (!includeAll) sql += ' AND isActive = 1';
  sql += ' ORDER BY price ASC';
  const rows = db.prepare(sql).all() as Array<Record<string, unknown>>;
  return res.json({packages: rows.map(formatPackage)});
});

router.get('/packages/:id', (req, res) => {
  const id = Number(req.params.id);
  const row = db.prepare('SELECT * FROM packages WHERE id = ? AND isArchived = 0').get(id) as Record<string, unknown> | undefined;
  if (!row) {
    return res.status(404).json({error: 'Package not found.'});
  }
  return res.json({package: formatPackage(row)});
});

router.post('/packages', requireAuth, requireAdmin, uploadImage.single('imageFile'), (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const nameHi = String(req.body.nameHi || '').trim();
    const tier = String(req.body.tier || 'Custom').trim();
    const price = sanitizePositiveInt(req.body.price, -1);
    const isSamplePrice = req.body.isSamplePrice === 'false' || req.body.isSamplePrice === false ? 0 : 1;
    const description = String(req.body.description || '').trim();
    const descriptionHi = String(req.body.descriptionHi || '').trim();
    const isActive = req.body.isActive === 'false' || req.body.isActive === false ? 0 : 1;

    let includedServiceIds: number[] = [];
    if (Array.isArray(req.body.includedServiceIds)) {
      includedServiceIds = req.body.includedServiceIds.map(Number).filter((n: number) => Number.isInteger(n) && n > 0);
    } else if (typeof req.body.includedServiceIds === 'string' && req.body.includedServiceIds.trim()) {
      try {
        includedServiceIds = JSON.parse(req.body.includedServiceIds).map(Number).filter((n: number) => n > 0);
      } catch {
        includedServiceIds = req.body.includedServiceIds.split(',').map((s: string) => Number(s.trim())).filter((n: number) => n > 0);
      }
    }

    let highlights: string[] = [];
    if (Array.isArray(req.body.highlights)) {
      highlights = req.body.highlights.map(String).filter(Boolean);
    } else if (typeof req.body.highlights === 'string' && req.body.highlights.trim()) {
      try {
        highlights = JSON.parse(req.body.highlights).map(String);
      } catch {
        highlights = req.body.highlights.split('\n').map((s: string) => s.trim()).filter(Boolean);
      }
    }

    let imageUrl = String(req.body.image || '').trim();
    if (req.file) imageUrl = `/uploads/${req.file.filename}`;
    else if (!isSafeImageUrl(imageUrl)) return res.status(400).json({error: 'Invalid image URL.'});

    if (!name || !description || price < 0) {
      return res.status(400).json({error: 'Package name, description, and valid price are required.'});
    }

    const info = db
      .prepare(`
        INSERT INTO packages (name, nameHi, tier, price, isSamplePrice, description, descriptionHi, includedServiceIds, highlights, image, isActive)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(name, nameHi, tier, price, isSamplePrice, description, descriptionHi, JSON.stringify(includedServiceIds), JSON.stringify(highlights), imageUrl, isActive);

    const created = db.prepare('SELECT * FROM packages WHERE id = ?').get(info.lastInsertRowid) as Record<string, unknown>;
    return res.status(201).json({package: formatPackage(created)});
  } catch (err) {
    console.error('Create package error:', err);
    return res.status(500).json({error: 'Could not create package.'});
  }
});

router.put('/packages/:id', requireAuth, requireAdmin, uploadImage.single('imageFile'), (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM packages WHERE id = ? AND isArchived = 0').get(id) as Record<string, unknown> | undefined;
    if (!existing) {
      return res.status(404).json({error: 'Package not found.'});
    }

    const name = String(req.body.name ?? existing.name).trim();
    const nameHi = String(req.body.nameHi ?? existing.nameHi).trim();
    const tier = String(req.body.tier ?? existing.tier).trim();
    const price = req.body.price !== undefined ? sanitizePositiveInt(req.body.price, -1) : Number(existing.price);
    const isSamplePrice =
      req.body.isSamplePrice !== undefined
        ? req.body.isSamplePrice === 'false' || req.body.isSamplePrice === false || req.body.isSamplePrice === 0
          ? 0
          : 1
        : Number(existing.isSamplePrice);
    const description = String(req.body.description ?? existing.description).trim();
    const descriptionHi = String(req.body.descriptionHi ?? existing.descriptionHi).trim();
    const isActive =
      req.body.isActive !== undefined
        ? req.body.isActive === 'false' || req.body.isActive === false || req.body.isActive === 0
          ? 0
          : 1
        : Number(existing.isActive);

    let includedServiceIds = parseJsonArray<number>(existing.includedServiceIds as string);
    if (req.body.includedServiceIds !== undefined) {
      if (Array.isArray(req.body.includedServiceIds)) {
        includedServiceIds = req.body.includedServiceIds.map(Number).filter((n: number) => n > 0);
      } else if (typeof req.body.includedServiceIds === 'string') {
        try {
          includedServiceIds = JSON.parse(req.body.includedServiceIds).map(Number).filter((n: number) => n > 0);
        } catch {
          includedServiceIds = req.body.includedServiceIds.split(',').map((s: string) => Number(s.trim())).filter((n: number) => n > 0);
        }
      }
    }

    let highlights = parseJsonArray<string>(existing.highlights as string);
    if (req.body.highlights !== undefined) {
      if (Array.isArray(req.body.highlights)) {
        highlights = req.body.highlights.map(String).filter(Boolean);
      } else if (typeof req.body.highlights === 'string') {
        try {
          highlights = JSON.parse(req.body.highlights).map(String);
        } catch {
          highlights = req.body.highlights.split('\n').map((s: string) => s.trim()).filter(Boolean);
        }
      }
    }

    let imageUrl = String(req.body.image ?? existing.image).trim();
    if (req.file) imageUrl = `/uploads/${req.file.filename}`;
    else if (!isSafeImageUrl(imageUrl)) return res.status(400).json({error: 'Invalid image URL.'});

    db.prepare(`
      UPDATE packages
      SET name = ?, nameHi = ?, tier = ?, price = ?, isSamplePrice = ?, description = ?, descriptionHi = ?,
          includedServiceIds = ?, highlights = ?, image = ?, isActive = ?, updatedAt = datetime('now')
      WHERE id = ?
    `).run(name, nameHi, tier, price, isSamplePrice, description, descriptionHi, JSON.stringify(includedServiceIds), JSON.stringify(highlights), imageUrl, isActive, id);

    const updated = db.prepare('SELECT * FROM packages WHERE id = ?').get(id) as Record<string, unknown>;
    return res.json({package: formatPackage(updated)});
  } catch (err) {
    console.error('Update package error:', err);
    return res.status(500).json({error: 'Could not update package.'});
  }
});

router.delete('/packages/:id', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM packages WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({error: 'Package not found.'});

  const usedInBooking = db.prepare('SELECT COUNT(*) as cnt FROM bookings WHERE packageId = ?').get(id) as {cnt: number};
  if (usedInBooking.cnt > 0) {
    db.prepare("UPDATE packages SET isArchived = 1, isActive = 0, updatedAt = datetime('now') WHERE id = ?").run(id);
    return res.json({archived: true, message: 'Package archived to preserve past booking records.'});
  }
  db.prepare('DELETE FROM packages WHERE id = ?').run(id);
  return res.json({deleted: true, message: 'Package deleted.'});
});

// ========================
// 4. BOOKINGS ROUTES
// ========================

router.post('/bookings', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const customerName = String(req.body.customerName || req.user!.fullName).trim();
    const mobile = String(req.body.mobile || req.user!.mobile).trim().replace(/\s+/g, '');
    const email = String(req.body.email || req.user!.email).trim().toLowerCase();
    const eventType = String(req.body.eventType || '').trim();
    const itemType = req.body.itemType === 'package' ? 'package' : 'service';
    const serviceId = itemType === 'service' ? Number(req.body.serviceId) : null;
    const packageId = itemType === 'package' ? Number(req.body.packageId) : null;
    const eventStartDate = String(req.body.eventStartDate || '').trim();
    const eventEndDate = String(req.body.eventEndDate || '').trim();
    const eventAddress = String(req.body.eventAddress || '').trim();
    const guestsCount = Math.max(10, sanitizePositiveInt(req.body.guestsCount, 100));
    const requirements = String(req.body.requirements || '').trim();
    const preferredPaymentMethod = ['Cash', 'UPI', 'Bank Transfer', 'Pay Later'].includes(req.body.preferredPaymentMethod)
      ? req.body.preferredPaymentMethod
      : 'Cash';

    const allowedEvents = ['Wedding', 'Engagement', 'Birthday', 'Reception', 'Anniversary', 'Other Events'];
    if (!allowedEvents.includes(eventType)) {
      return res.status(400).json({error: 'Please select a valid event type.'});
    }
    if (!customerName || !isValidMobile(mobile) || !isValidEmail(email)) {
      return res.status(400).json({error: 'Valid customer name, 10-digit mobile number, and email are required.'});
    }
    if (!eventAddress || eventAddress.length < 5) {
      return res.status(400).json({error: 'Please enter the complete event venue address.'});
    }

    const days = calcDaysInclusive(eventStartDate, eventEndDate);
    if (days < 1 || days > 30) {
      return res.status(400).json({error: 'Event end date must be on or after the start date (max 30 days).'});
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    if (eventStartDate < todayStr) {
      return res.status(400).json({error: 'Event start date cannot be in the past.'});
    }

    // Backend authoritative price calculation + snapshot
    let bookedItemName = '';
    let bookedUnitPrice = 0;

    if (itemType === 'service') {
      if (!serviceId) return res.status(400).json({error: 'Please select a service.'});
      const svc = db.prepare('SELECT * FROM services WHERE id = ? AND isActive = 1 AND isArchived = 0').get(serviceId) as
        | {id: number; name: string; price: number; capacity: number}
        | undefined;
      if (!svc) return res.status(404).json({error: 'Selected service is unavailable.'});

      const avail = checkServiceAvailability(svc.id, eventStartDate, eventEndDate);
      if (!avail.ok) {
        return res.status(409).json({
          error: `All ${avail.capacity} units of "${svc.name}" are already confirmed for these dates. Please choose alternate dates or contact S.K Tent House.`,
        });
      }

      bookedItemName = svc.name;
      bookedUnitPrice = svc.price;
    } else {
      if (!packageId) return res.status(400).json({error: 'Please select a package.'});
      const pkg = db.prepare('SELECT * FROM packages WHERE id = ? AND isActive = 1 AND isArchived = 0').get(packageId) as
        | {id: number; name: string; price: number; includedServiceIds: string}
        | undefined;
      if (!pkg) return res.status(404).json({error: 'Selected package is unavailable.'});

      // Check capacity for included services inside the package
      const includedIds = parseJsonArray<number>(pkg.includedServiceIds);
      for (const sid of includedIds) {
        const avail = checkServiceAvailability(sid, eventStartDate, eventEndDate);
        if (!avail.ok) {
          return res.status(409).json({
            error: 'One or more included services in this package are fully booked on the selected dates.',
          });
        }
      }

      bookedItemName = pkg.name;
      bookedUnitPrice = pkg.price;
    }

    // First day 100% base rate, each extra consecutive day +50% extension fee
    const totalAmount = days === 1 ? bookedUnitPrice : Math.round(bookedUnitPrice + (days - 1) * bookedUnitPrice * 0.5);
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randPart = crypto.randomBytes(2).toString('hex').toUpperCase();
    const bookingCode = `SKB-${datePart}-${randPart}`;

    const info = db
      .prepare(`
        INSERT INTO bookings (
          bookingCode, userId, customerName, mobile, email, eventType, itemType,
          serviceId, packageId, bookedItemName, bookedUnitPrice, eventStartDate,
          eventEndDate, eventDays, eventAddress, guestsCount, requirements,
          totalAmount, remainingAmount, preferredPaymentMethod, paymentStatus, bookingStatus
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Unpaid', 'Pending')
      `)
      .run(
        bookingCode,
        userId,
        customerName,
        mobile,
        email,
        eventType,
        itemType,
        serviceId,
        packageId,
        bookedItemName,
        bookedUnitPrice,
        eventStartDate,
        eventEndDate,
        days,
        eventAddress,
        guestsCount,
        requirements,
        totalAmount,
        totalAmount,
        preferredPaymentMethod
      );

    const created = db.prepare('SELECT * FROM bookings WHERE id = ?').get(info.lastInsertRowid);
    return res.status(201).json({booking: created});
  } catch (err) {
    console.error('Create booking error:', err);
    return res.status(500).json({error: 'Unable to submit booking.'});
  }
});

router.get('/bookings/my-bookings', requireAuth, (req: AuthenticatedRequest, res) => {
  const rows = db.prepare('SELECT * FROM bookings WHERE userId = ? ORDER BY createdAt DESC').all(req.user!.id);
  return res.json({bookings: rows});
});

router.get('/bookings/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id) as {userId: number} | undefined;
  if (!booking) {
    return res.status(404).json({error: 'Booking not found.'});
  }
  if (req.user!.role !== 'admin' && booking.userId !== req.user!.id) {
    return res.status(403).json({error: 'You do not have permission to view this booking.'});
  }
  const payments = db
    .prepare('SELECT p.*, u.fullName as recordedByName FROM payments p LEFT JOIN users u ON p.recordedBy = u.id WHERE p.bookingId = ? ORDER BY p.paymentDate DESC, p.id DESC')
    .all(id);
  return res.json({booking, payments});
});

router.patch('/bookings/:id/cancel', requireAuth, (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id) as
    | {id: number; userId: number; bookingStatus: string}
    | undefined;
  if (!booking) {
    return res.status(404).json({error: 'Booking not found.'});
  }
  if (booking.userId !== req.user!.id && req.user!.role !== 'admin') {
    return res.status(403).json({error: 'Unauthorized.'});
  }
  if (!['Pending', 'Confirmed'].includes(booking.bookingStatus)) {
    return res.status(400).json({error: `Cannot cancel a booking that is already ${booking.bookingStatus}.`});
  }
  const reason = String(req.body.reason || 'Customer requested cancellation').trim();
  if (booking.bookingStatus === 'Pending') {
    db.prepare("UPDATE bookings SET bookingStatus = 'Cancelled', cancellationRequested = 1, cancellationReason = ?, updatedAt = datetime('now') WHERE id = ?").run(
      reason,
      id
    );
  } else {
    db.prepare("UPDATE bookings SET cancellationRequested = 1, cancellationReason = ?, updatedAt = datetime('now') WHERE id = ?").run(
      reason,
      id
    );
  }
  const updated = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
  return res.json({booking: updated});
});

router.get('/admin/bookings', requireAuth, requireAdmin, (req, res) => {
  const status = String(req.query.status || '').trim();
  const date = String(req.query.date || '').trim();
  const search = String(req.query.search || '').trim().toLowerCase();

  let sql = 'SELECT * FROM bookings WHERE 1=1';
  const params: Array<string> = [];

  if (status && status !== 'All') {
    sql += ' AND bookingStatus = ?';
    params.push(status);
  }
  if (date) {
    sql += ' AND eventStartDate <= ? AND eventEndDate >= ?';
    params.push(date, date);
  }
  sql += ' ORDER BY createdAt DESC';

  let rows = db.prepare(sql).all(...params) as Array<Record<string, unknown>>;
  if (search) {
    rows = rows.filter(
      (b) =>
        String(b.bookingCode).toLowerCase().includes(search) ||
        String(b.customerName).toLowerCase().includes(search) ||
        String(b.mobile).toLowerCase().includes(search) ||
        String(b.bookedItemName).toLowerCase().includes(search)
    );
  }
  return res.json({bookings: rows});
});

router.patch('/admin/bookings/:id/status', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id) as
    | {
        id: number;
        itemType: string;
        serviceId: number | null;
        packageId: number | null;
        eventStartDate: string;
        eventEndDate: string;
        bookingStatus: string;
      }
    | undefined;
  if (!booking) return res.status(404).json({error: 'Booking not found.'});

  const nextStatus = String(req.body.bookingStatus || '').trim();
  const adminNotes = req.body.adminNotes !== undefined ? String(req.body.adminNotes).trim() : undefined;
  const allowed = ['Pending', 'Confirmed', 'In Progress', 'Completed', 'Cancelled', 'Rejected'];
  if (!allowed.includes(nextStatus)) {
    return res.status(400).json({error: 'Invalid booking status.'});
  }

  // Re-verify capacity before moving into Confirmed or In Progress
  if ((nextStatus === 'Confirmed' || nextStatus === 'In Progress') && !['Confirmed', 'In Progress'].includes(booking.bookingStatus)) {
    if (booking.itemType === 'service' && booking.serviceId) {
      const avail = checkServiceAvailability(booking.serviceId, booking.eventStartDate, booking.eventEndDate, booking.id);
      if (!avail.ok) {
        return res.status(409).json({error: `Capacity limit reached (${avail.activeCount}/${avail.capacity} confirmed) for these dates.`});
      }
    } else if (booking.itemType === 'package' && booking.packageId) {
      const pkg = db.prepare('SELECT includedServiceIds FROM packages WHERE id = ?').get(booking.packageId) as {includedServiceIds: string} | undefined;
      if (pkg) {
        for (const sid of parseJsonArray<number>(pkg.includedServiceIds)) {
          const avail = checkServiceAvailability(sid, booking.eventStartDate, booking.eventEndDate, booking.id);
          if (!avail.ok) {
            return res.status(409).json({error: 'Capacity limit reached for one of the services included in this package on these dates.'});
          }
        }
      }
    }
  }

  if (adminNotes !== undefined) {
    db.prepare("UPDATE bookings SET bookingStatus = ?, adminNotes = ?, updatedAt = datetime('now') WHERE id = ?").run(nextStatus, adminNotes, id);
  } else {
    db.prepare("UPDATE bookings SET bookingStatus = ?, updatedAt = datetime('now') WHERE id = ?").run(nextStatus, id);
  }

  const updated = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
  return res.json({booking: updated});
});

router.patch('/admin/bookings/:id/price', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id) as
    | {id: number; paidAmount: number}
    | undefined;
  if (!booking) return res.status(404).json({error: 'Booking not found.'});

  const newTotal = sanitizePositiveInt(req.body.totalAmount, -1);
  const note = String(req.body.agreedPriceNote || 'Updated by owner with customer approval').trim();

  if (newTotal < booking.paidAmount) {
    return res.status(400).json({error: `Agreed total price cannot be less than already paid amount (₹${booking.paidAmount}).`});
  }

  const remaining = Math.max(0, newTotal - booking.paidAmount);
  const paymentStatus = booking.paidAmount === 0 ? 'Unpaid' : remaining === 0 ? 'Paid' : 'Partially Paid';

  db.prepare(`
    UPDATE bookings
    SET totalAmount = ?, remainingAmount = ?, agreedPriceNote = ?, paymentStatus = ?, updatedAt = datetime('now')
    WHERE id = ?
  `).run(newTotal, remaining, note, paymentStatus, id);

  const updated = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
  return res.json({booking: updated});
});

// ========================
// 5. PAYMENT ROUTES
// ========================

router.post('/admin/payments', requireAuth, requireAdmin, (req: AuthenticatedRequest, res) => {
  try {
    const bookingId = Number(req.body.bookingId);
    const amount = sanitizePositiveInt(req.body.amount, 0);
    const paymentMethod = String(req.body.paymentMethod || '').trim();
    const transactionRef = String(req.body.transactionRef || '').trim();
    const paymentDate = String(req.body.paymentDate || new Date().toISOString().slice(0, 10)).trim();
    const notes = String(req.body.notes || '').trim();

    if (!['Cash', 'UPI', 'Bank Transfer', 'Pay Later'].includes(paymentMethod)) {
      return res.status(400).json({error: 'Invalid payment method.'});
    }
    if (amount <= 0) {
      return res.status(400).json({error: 'Payment amount must be greater than ₹0.'});
    }

    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId) as
      | {id: number; totalAmount: number; paidAmount: number; advanceAmount: number; remainingAmount: number}
      | undefined;
    if (!booking) return res.status(404).json({error: 'Booking not found.'});

    if (amount > booking.remainingAmount) {
      return res.status(400).json({error: `Payment exceeds remaining balance of ₹${booking.remainingAmount}.`});
    }

    const tx = db.transaction(() => {
      db.prepare(`
        INSERT INTO payments (bookingId, amount, paymentMethod, transactionRef, paymentDate, recordedBy, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(bookingId, amount, paymentMethod, transactionRef, paymentDate, req.user!.id, notes);

      const newPaid = booking.paidAmount + amount;
      const newAdvance = booking.advanceAmount === 0 ? amount : booking.advanceAmount;
      const newRemaining = Math.max(0, booking.totalAmount - newPaid);
      const nextStatus = newRemaining === 0 ? 'Paid' : 'Partially Paid';

      db.prepare(`
        UPDATE bookings
        SET paidAmount = ?, advanceAmount = ?, remainingAmount = ?, paymentStatus = ?, updatedAt = datetime('now')
        WHERE id = ?
      `).run(newPaid, newAdvance, newRemaining, nextStatus, bookingId);
    });

    tx();

    const updatedBooking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
    const payments = db
      .prepare('SELECT p.*, u.fullName as recordedByName FROM payments p LEFT JOIN users u ON p.recordedBy = u.id WHERE p.bookingId = ? ORDER BY p.paymentDate DESC, p.id DESC')
      .all(bookingId);

    return res.status(201).json({booking: updatedBooking, payments});
  } catch (err) {
    console.error('Record payment error:', err);
    return res.status(500).json({error: 'Could not record payment.'});
  }
});

router.get('/bookings/:id/payments', requireAuth, (req: AuthenticatedRequest, res) => {
  const bookingId = Number(req.params.id);
  const booking = db.prepare('SELECT userId FROM bookings WHERE id = ?').get(bookingId) as {userId: number} | undefined;
  if (!booking) return res.status(404).json({error: 'Booking not found.'});
  if (req.user!.role !== 'admin' && booking.userId !== req.user!.id) {
    return res.status(403).json({error: 'Unauthorized.'});
  }
  const payments = db
    .prepare('SELECT p.*, u.fullName as recordedByName FROM payments p LEFT JOIN users u ON p.recordedBy = u.id WHERE p.bookingId = ? ORDER BY p.paymentDate DESC, p.id DESC')
    .all(bookingId);
  return res.json({payments});
});

// ========================
// 6. CUSTOMERS ROUTES
// ========================

router.get('/customers/profile', requireAuth, (req: AuthenticatedRequest, res) => {
  return res.json({profile: req.user});
});

router.put('/customers/profile', requireAuth, uploadImage.single('profileImageFile'), (req: AuthenticatedRequest, res) => {
  try {
    const fullName = String(req.body.fullName ?? req.user!.fullName).trim();
    const mobile = String(req.body.mobile ?? req.user!.mobile).trim().replace(/\s+/g, '');
    const address = String(req.body.address ?? req.user!.address).trim();
    let profileImage = String(req.body.profileImage ?? req.user!.profileImage).trim();

    if (fullName.length < 2) return res.status(400).json({error: 'Full name is required.'});
    if (!isValidMobile(mobile)) return res.status(400).json({error: 'Valid 10-digit mobile number is required.'});
    if (req.file) {
      profileImage = `/uploads/${req.file.filename}`;
    } else if (!isSafeImageUrl(profileImage)) {
      return res.status(400).json({error: 'Invalid profile image URL.'});
    }

    db.prepare(`
      UPDATE users SET fullName = ?, mobile = ?, address = ?, profileImage = ?, updatedAt = datetime('now')
      WHERE id = ?
    `).run(fullName, mobile, address, profileImage, req.user!.id);

    const updated = db
      .prepare('SELECT id, fullName, mobile, email, role, address, profileImage, isActive FROM users WHERE id = ?')
      .get(req.user!.id);
    return res.json({user: updated});
  } catch (err) {
    console.error('Update profile error:', err);
    return res.status(500).json({error: 'Failed to update profile.'});
  }
});

router.get('/admin/customers', requireAuth, requireAdmin, (req, res) => {
  const search = String(req.query.search || '').trim().toLowerCase();
  const rows = db
    .prepare(`
      SELECT u.id, u.fullName, u.mobile, u.email, u.address, u.profileImage, u.isActive, u.createdAt,
             COUNT(b.id) as bookingCount,
             COALESCE(SUM(b.paidAmount), 0) as totalPaid
      FROM users u
      LEFT JOIN bookings b ON b.userId = u.id
      WHERE u.role = 'customer'
      GROUP BY u.id
      ORDER BY u.createdAt DESC
    `)
    .all() as Array<Record<string, unknown>>;

  const filtered = search
    ? rows.filter(
        (c) =>
          String(c.fullName).toLowerCase().includes(search) ||
          String(c.mobile).toLowerCase().includes(search) ||
          String(c.email).toLowerCase().includes(search)
      )
    : rows;

  return res.json({customers: filtered.map((c) => ({...c, isActive: Boolean(c.isActive)}))});
});

router.get('/admin/customers/:id/bookings', requireAuth, requireAdmin, (req, res) => {
  const customerId = Number(req.params.id);
  const bookings = db.prepare('SELECT * FROM bookings WHERE userId = ? ORDER BY createdAt DESC').all(customerId);
  return res.json({bookings});
});

router.patch('/admin/customers/:id/status', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const isActive = req.body.isActive ? 1 : 0;
  const user = db.prepare("SELECT id FROM users WHERE id = ? AND role = 'customer'").get(id);
  if (!user) return res.status(404).json({error: 'Customer not found.'});
  db.prepare("UPDATE users SET isActive = ?, updatedAt = datetime('now') WHERE id = ?").run(isActive, id);
  return res.json({id, isActive: Boolean(isActive)});
});

// ========================
// 7. GALLERY ROUTES
// ========================

router.get('/gallery', (req, res) => {
  const category = String(req.query.category || '').trim();
  let sql = 'SELECT * FROM gallery WHERE isActive = 1';
  const params: string[] = [];
  if (category && category !== 'All') {
    sql += ' AND category = ?';
    params.push(category);
  }
  sql += ' ORDER BY displayOrder ASC, id DESC';
  const items = db.prepare(sql).all(...params);
  return res.json({gallery: items});
});

router.post('/gallery', requireAuth, requireAdmin, uploadImage.single('imageFile'), (req, res) => {
  const title = String(req.body.title || '').trim();
  const titleHi = String(req.body.titleHi || '').trim();
  const category = String(req.body.category || 'Wedding Decoration').trim();
  const displayOrder = sanitizePositiveInt(req.body.displayOrder, 0);
  let imageUrl = String(req.body.imageUrl || '').trim();

  if (req.file) imageUrl = `/uploads/${req.file.filename}`;
  else if (!isSafeImageUrl(imageUrl)) return res.status(400).json({error: 'Invalid image URL.'});

  if (!title || !imageUrl) {
    return res.status(400).json({error: 'Title and image are required.'});
  }

  const info = db
    .prepare('INSERT INTO gallery (title, titleHi, category, imageUrl, displayOrder, isActive) VALUES (?, ?, ?, ?, ?, 1)')
    .run(title, titleHi, category, imageUrl, displayOrder);
  const created = db.prepare('SELECT * FROM gallery WHERE id = ?').get(info.lastInsertRowid);
  return res.status(201).json({item: created});
});

router.put('/gallery/:id', requireAuth, requireAdmin, uploadImage.single('imageFile'), (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM gallery WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!existing) return res.status(404).json({error: 'Gallery item not found.'});

  const title = String(req.body.title ?? existing.title).trim();
  const titleHi = String(req.body.titleHi ?? existing.titleHi).trim();
  const category = String(req.body.category ?? existing.category).trim();
  const displayOrder = req.body.displayOrder !== undefined ? sanitizePositiveInt(req.body.displayOrder, 0) : Number(existing.displayOrder);
  let imageUrl = String(req.body.imageUrl ?? existing.imageUrl).trim();
  if (req.file) imageUrl = `/uploads/${req.file.filename}`;
  else if (!isSafeImageUrl(imageUrl)) return res.status(400).json({error: 'Invalid image URL.'});

  db.prepare("UPDATE gallery SET title = ?, titleHi = ?, category = ?, imageUrl = ?, displayOrder = ?, updatedAt = datetime('now') WHERE id = ?").run(
    title,
    titleHi,
    category,
    imageUrl,
    displayOrder,
    id
  );
  const updated = db.prepare('SELECT * FROM gallery WHERE id = ?').get(id);
  return res.json({item: updated});
});

router.delete('/gallery/:id', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM gallery WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({error: 'Gallery item not found.'});
  db.prepare('DELETE FROM gallery WHERE id = ?').run(id);
  return res.json({deleted: true});
});

// ========================
// 8. ENQUIRIES ROUTES
// ========================

router.post('/enquiries', authLimiter, (req, res) => {
  const fullName = String(req.body.fullName || '').trim();
  const mobile = String(req.body.mobile || '').trim().replace(/\s+/g, '');
  const email = String(req.body.email || '').trim().toLowerCase();
  const subject = String(req.body.subject || '').trim();
  const message = String(req.body.message || '').trim();

  if (fullName.length < 2) return res.status(400).json({error: 'Please enter your full name.'});
  if (!isValidMobile(mobile)) return res.status(400).json({error: 'Please enter a valid 10-digit mobile number.'});
  if (email && !isValidEmail(email)) return res.status(400).json({error: 'Please enter a valid email address.'});
  if (subject.length < 2 || message.length < 5) {
    return res.status(400).json({error: 'Please enter subject and message.'});
  }

  const info = db
    .prepare('INSERT INTO enquiries (fullName, mobile, email, subject, message, status) VALUES (?, ?, ?, ?, ?, ?)')
    .run(fullName, mobile, email, subject, message, 'Pending');

  const created = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(info.lastInsertRowid);
  return res.status(201).json({enquiry: created, message: 'Thank you! Your enquiry has been sent to S.K Tent House.'});
});

router.get('/admin/enquiries', requireAuth, requireAdmin, (req, res) => {
  const search = String(req.query.search || '').trim().toLowerCase();
  const status = String(req.query.status || '').trim();
  let sql = 'SELECT * FROM enquiries WHERE 1=1';
  const params: string[] = [];
  if (status && status !== 'All') {
    sql += ' AND status = ?';
    params.push(status);
  }
  sql += ' ORDER BY createdAt DESC';
  let rows = db.prepare(sql).all(...params) as Array<Record<string, unknown>>;
  if (search) {
    rows = rows.filter(
      (e) =>
        String(e.fullName).toLowerCase().includes(search) ||
        String(e.mobile).toLowerCase().includes(search) ||
        String(e.subject).toLowerCase().includes(search)
    );
  }
  return res.json({enquiries: rows});
});

router.patch('/admin/enquiries/:id/status', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const status = String(req.body.status || '').trim();
  const adminReplyNote = req.body.adminReplyNote !== undefined ? String(req.body.adminReplyNote).trim() : '';
  if (!['Pending', 'Replied', 'Resolved'].includes(status)) {
    return res.status(400).json({error: 'Invalid enquiry status.'});
  }
  const existing = db.prepare('SELECT id FROM enquiries WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({error: 'Enquiry not found.'});

  db.prepare("UPDATE enquiries SET status = ?, adminReplyNote = ?, updatedAt = datetime('now') WHERE id = ?").run(status, adminReplyNote, id);
  const updated = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(id);
  return res.json({enquiry: updated});
});

router.delete('/admin/enquiries/:id', requireAuth, requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM enquiries WHERE id = ?').run(id);
  return res.json({deleted: true});
});

// ========================
// 9. SETTINGS & DASHBOARD
// ========================

router.get('/settings', (_req, res) => {
  const settings = db.prepare('SELECT * FROM website_settings WHERE id = 1').get();
  return res.json({settings});
});

router.put(
  '/admin/settings',
  requireAuth,
  requireAdmin,
  uploadImage.fields([
    {name: 'logoFile', maxCount: 1},
    {name: 'heroBannerFile', maxCount: 1},
  ]),
  (req, res) => {
    try {
      const existing = db.prepare('SELECT * FROM website_settings WHERE id = 1').get() as Record<string, string>;
      const files = req.files as Record<string, Express.Multer.File[]> | undefined;

      let logoUrl = String(req.body.logoUrl ?? existing.logoUrl).trim();
      let heroBannerUrl = String(req.body.heroBannerUrl ?? existing.heroBannerUrl).trim();

      if (files?.logoFile?.[0]) logoUrl = `/uploads/${files.logoFile[0].filename}`;
      if (files?.heroBannerFile?.[0]) heroBannerUrl = `/uploads/${files.heroBannerFile[0].filename}`;

      if (!isSafeImageUrl(logoUrl) || !isSafeImageUrl(heroBannerUrl)) {
        return res.status(400).json({error: 'Invalid image URL.'});
      }

      db.prepare(`
        UPDATE website_settings SET
          businessName = ?, ownerName = ?, mobile = ?, alternateMobile = ?, whatsappNumber = ?,
          email = ?, address = ?, googleMapsUrl = ?, logoUrl = ?, heroBannerUrl = ?,
          heroTitle = ?, heroTitleHi = ?, heroSubtitle = ?, heroSubtitleHi = ?,
          aboutText = ?, aboutTextHi = ?, facebookUrl = ?, instagramUrl = ?, youtubeUrl = ?,
          updatedAt = datetime('now')
        WHERE id = 1
      `).run(
        String(req.body.businessName ?? existing.businessName).trim(),
        String(req.body.ownerName ?? existing.ownerName).trim(),
        String(req.body.mobile ?? existing.mobile).trim(),
        String(req.body.alternateMobile ?? existing.alternateMobile).trim(),
        String(req.body.whatsappNumber ?? existing.whatsappNumber).trim(),
        String(req.body.email ?? existing.email).trim(),
        String(req.body.address ?? existing.address).trim(),
        String(req.body.googleMapsUrl ?? existing.googleMapsUrl).trim(),
        logoUrl,
        heroBannerUrl,
        String(req.body.heroTitle ?? existing.heroTitle).trim(),
        String(req.body.heroTitleHi ?? existing.heroTitleHi).trim(),
        String(req.body.heroSubtitle ?? existing.heroSubtitle).trim(),
        String(req.body.heroSubtitleHi ?? existing.heroSubtitleHi).trim(),
        String(req.body.aboutText ?? existing.aboutText).trim(),
        String(req.body.aboutTextHi ?? existing.aboutTextHi).trim(),
        String(req.body.facebookUrl ?? existing.facebookUrl).trim(),
        String(req.body.instagramUrl ?? existing.instagramUrl).trim(),
        String(req.body.youtubeUrl ?? existing.youtubeUrl).trim()
      );

      const updated = db.prepare('SELECT * FROM website_settings WHERE id = 1').get();
      return res.json({settings: updated});
    } catch (err) {
      console.error('Settings update error:', err);
      return res.status(500).json({error: 'Could not update website settings.'});
    }
  }
);

router.get('/admin/dashboard', requireAuth, requireAdmin, (_req, res) => {
  const totalCustomers = (db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'customer'").get() as {c: number}).c;
  const totalServices = (db.prepare('SELECT COUNT(*) as c FROM services WHERE isArchived = 0').get() as {c: number}).c;
  const totalBookings = (db.prepare('SELECT COUNT(*) as c FROM bookings').get() as {c: number}).c;
  const pendingBookings = (db.prepare("SELECT COUNT(*) as c FROM bookings WHERE bookingStatus = 'Pending'").get() as {c: number}).c;
  const confirmedBookings = (db.prepare("SELECT COUNT(*) as c FROM bookings WHERE bookingStatus = 'Confirmed'").get() as {c: number}).c;
  const completedBookings = (db.prepare("SELECT COUNT(*) as c FROM bookings WHERE bookingStatus = 'Completed'").get() as {c: number}).c;
  const totalEnquiries = (db.prepare('SELECT COUNT(*) as c FROM enquiries').get() as {c: number}).c;
  const totalReceivedPayments = (db.prepare('SELECT COALESCE(SUM(amount), 0) as s FROM payments').get() as {s: number}).s;

  const recentBookings = db.prepare('SELECT * FROM bookings ORDER BY createdAt DESC LIMIT 6').all();
  const recentEnquiries = db.prepare('SELECT * FROM enquiries ORDER BY createdAt DESC LIMIT 6').all();

  return res.json({
    stats: {
      totalCustomers,
      totalServices,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      completedBookings,
      totalEnquiries,
      totalReceivedPayments,
    },
    recentBookings,
    recentEnquiries,
  });
});

export default router;
