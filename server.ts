import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;
const USERNAME_REGEX = /^[a-zA-Z0-9._@-]{3,60}$/;

const INITIAL_SETTINGS = {
  logoUrl: '',
  whatsappNumber: '6285646838569',
  tiktokUrl: 'https://www.tiktok.com/@mirra.feb',
  instagramUrl: 'https://www.instagram.com/mira.fy',
};

const INITIAL_PRODUCTS = [
  {
    id: 'hb-lotion-malam',
    name: 'HB Lotion Malam',
    category: 'Body Lotion',
    price: 230000,
    weight: '120',
    sizeInfo: '100 ml',
    benefits: '-',
    usage: '-',
    imageUrl: '/assets/aistudio/Gambar_WhatsApp_2024-08-30_pukul_21.50.54_b926e274_0a4392c2.jpg',
    isFeatured: true,
    isActive: true,
  },
  {
    id: 'hb-lotion-siang',
    name: 'HB Lotion Siang',
    category: 'Body Lotion',
    price: 150000,
    weight: '120',
    sizeInfo: '100 ml',
    benefits: '-',
    usage: '-',
    imageUrl: '/assets/aistudio/Gambar_WhatsApp_2024-08-30_pukul_21.50.53_1e8a20f4_4e4f39ca.jpg',
    isFeatured: true,
    isActive: true,
  },
  {
    id: 'toner-strong',
    name: 'Toner Strong',
    category: 'Toner',
    price: 50000,
    weight: '-',
    sizeInfo: '100 ml',
    benefits: '-',
    usage: '-',
    imageUrl: '/assets/aistudio/hbku_c8e4c9c6.png',
    isFeatured: true,
    isActive: true,
  },
  {
    id: 'sabun-susu-dosting',
    name: 'Sabun Susu Dosting',
    category: 'Sabun Mandi',
    price: 0,
    weight: '80',
    sizeInfo: '80 gram',
    benefits: '-',
    usage: '-',
    imageUrl: '/assets/aistudio/hbku_c8e4c9c6.png',
    isFeatured: false,
    isActive: true,
  },
];

const INITIAL_TESTIMONIALS = [
  {
    id: 'contoh-testimoni-1',
    customerName: 'Siti Rahmawati',
    city: 'Palangkaraya',
    content:
      'HB Lotion Malam dan Siangnya nyaman dipakai, mudah meresap, dan informasi harga serta ukuran di katalog sangat jelas sebelum pesan ke admin.',
    isVisible: true,
    isExample: true,
  },
  {
    id: 'contoh-testimoni-2',
    customerName: 'Nadia Putri',
    city: 'Banjarmasin',
    content:
      'Sudah coba Toner Strong dan Sabun Susu Dosting, kulit terasa lebih bersih dan halus. Pelayanan admin lewat WhatsApp juga ramah dan cepat.',
    isVisible: true,
    isExample: true,
  },
  {
    id: 'contoh-testimoni-3',
    customerName: 'Rina Kusuma',
    city: 'Sampit',
    content:
      'Suka sekali dengan HB Lotion Malam HB MR Skin. Pengiriman dari Palangkaraya dikemas rapi dan aman sampai tujuan.',
    isVisible: true,
    isExample: true,
  },
];

// --- SQLite Initialization ---
const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const db = new DatabaseSync(path.join(dataDir, 'hbmrskin.db'));
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS admin_auth (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    username TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_sessions (
    token_hash TEXT PRIMARY KEY,
    username TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price INTEGER NOT NULL,
    weight TEXT NOT NULL,
    size_info TEXT NOT NULL,
    benefits TEXT NOT NULL,
    usage TEXT NOT NULL,
    image_url TEXT NOT NULL,
    is_featured INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS testimonials (
    id TEXT PRIMARY KEY,
    customer_name TEXT NOT NULL,
    city TEXT NOT NULL,
    content TEXT NOT NULL,
    is_visible INTEGER NOT NULL DEFAULT 1,
    is_example INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS site_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    logo_url TEXT NOT NULL,
    whatsapp_number TEXT NOT NULL,
    tiktok_url TEXT NOT NULL,
    instagram_url TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

function seedInitialData(): void {
  const seeded = db.prepare('SELECT value FROM meta WHERE key = ?').get('seeded_v1') as
    | { value: string }
    | undefined;
  const now = new Date().toISOString();

  db.prepare(
    `INSERT OR IGNORE INTO site_settings (id, logo_url, whatsapp_number, tiktok_url, instagram_url, updated_at)
     VALUES (1, ?, ?, ?, ?, ?)`,
  ).run(
    INITIAL_SETTINGS.logoUrl,
    INITIAL_SETTINGS.whatsappNumber,
    INITIAL_SETTINGS.tiktokUrl,
    INITIAL_SETTINGS.instagramUrl,
    now,
  );

  if (seeded?.value === '1') return;

  db.exec('BEGIN IMMEDIATE');
  try {
    const insertProduct = db.prepare(
      `INSERT OR IGNORE INTO products
       (id, name, category, price, weight, size_info, benefits, usage, image_url, is_featured, is_active, sort_order, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    INITIAL_PRODUCTS.forEach((p, idx) => {
      insertProduct.run(
        p.id,
        p.name,
        p.category,
        p.price,
        p.weight,
        p.sizeInfo,
        p.benefits,
        p.usage,
        p.imageUrl,
        p.isFeatured ? 1 : 0,
        p.isActive ? 1 : 0,
        idx,
        now,
        now,
      );
    });

    const insertTestimonial = db.prepare(
      `INSERT OR IGNORE INTO testimonials
       (id, customer_name, city, content, is_visible, is_example, sort_order, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    INITIAL_TESTIMONIALS.forEach((t, idx) => {
      insertTestimonial.run(
        t.id,
        t.customerName,
        t.city,
        t.content,
        t.isVisible ? 1 : 0,
        t.isExample ? 1 : 0,
        idx,
        now,
        now,
      );
    });

    db.prepare('INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)').run('seeded_v1', '1');
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

seedInitialData();

// --- Security & Auth Helpers ---
function getEnvAdminCredentials(): { username: string; password: string } | null {
  const password = typeof process.env.ADMIN_PASSWORD === 'string' ? process.env.ADMIN_PASSWORD : '';
  if (!password.trim()) return null;
  const rawUser = typeof process.env.ADMIN_USERNAME === 'string' ? process.env.ADMIN_USERNAME.trim() : '';
  return {
    username: rawUser || 'admin',
    password,
  };
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function safeEqualText(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const stored = Buffer.from(storedHash, 'hex');
    if (derived.length !== stored.length) return false;
    return crypto.timingSafeEqual(derived, stored);
  } catch {
    return false;
  }
}

interface AdminAuthRow {
  username: string;
  password_salt: string;
  password_hash: string;
}

function getStoredAdmin(): AdminAuthRow | null {
  const row = db
    .prepare('SELECT username, password_salt, password_hash FROM admin_auth WHERE id = 1')
    .get() as AdminAuthRow | undefined;
  return row ?? null;
}

function createSession(username: string): string {
  const now = Date.now();
  db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(now);
  const token = crypto.randomBytes(32).toString('base64url');
  const tokenHash = sha256Hex(token);
  db.prepare(
    'INSERT INTO admin_sessions (token_hash, username, expires_at, created_at) VALUES (?, ?, ?, ?)',
  ).run(tokenHash, username, now + SESSION_TTL_MS, now);
  return token;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length > 0 && token.length <= 256 ? token : null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Sesi admin diperlukan. Silakan login terlebih dahulu.' });
    return;
  }
  const now = Date.now();
  const row = db
    .prepare('SELECT username, expires_at FROM admin_sessions WHERE token_hash = ?')
    .get(sha256Hex(token)) as { username: string; expires_at: number } | undefined;

  if (!row || row.expires_at <= now) {
    if (row) {
      db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(sha256Hex(token));
    }
    res.status(401).json({ error: 'Sesi admin sudah berakhir. Silakan login kembali.' });
    return;
  }

  // Ensure session still matches the currently active admin username
  const envCreds = getEnvAdminCredentials();
  const activeUsername = envCreds ? envCreds.username : getStoredAdmin()?.username;
  if (!activeUsername || !safeEqualText(row.username.toLowerCase(), activeUsername.toLowerCase())) {
    db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(sha256Hex(token));
    res.status(401).json({ error: 'Sesi admin sudah tidak berlaku. Silakan login kembali.' });
    return;
  }
  res.locals.adminUsername = activeUsername;
  next();
}

// Simple per-IP in-memory rate limiter for auth endpoints
const authAttempts = new Map<string, { count: number; resetAt: number }>();
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_ATTEMPTS = 20;

function checkAuthRateLimit(req: Request, res: Response): boolean {
  const now = Date.now();
  if (authAttempts.size > 1000) {
    for (const [k, v] of authAttempts) {
      if (v.resetAt <= now) authAttempts.delete(k);
    }
  }
  const key = req.ip || 'unknown';
  const entry = authAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    authAttempts.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX_ATTEMPTS) {
    res.status(429).json({
      error: 'Terlalu banyak percobaan login. Silakan tunggu beberapa menit lalu coba lagi.',
    });
    return false;
  }
  entry.count += 1;
  return true;
}

// --- Validation Helpers ---
function isSafeImageSrc(value: string): boolean {
  if (!value || value.length > 500000) return false;
  if (value.startsWith('/assets/') && !value.includes('..') && !value.includes('\\')) {
    return true;
  }
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(value)) {
    return true;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isSafeExternalUrl(value: string): boolean {
  if (!value) return true;
  if (value.length > 300) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function slugifyId(text: string): string {
  const base = text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return base || `item-${Date.now().toString(36)}`;
}

function validateUsername(raw: unknown): string {
  if (typeof raw !== 'string') {
    throw new Error('Username wajib diisi.');
  }
  const trimmed = raw.trim();
  if (!USERNAME_REGEX.test(trimmed)) {
    throw new Error('Username harus 3–60 karakter (huruf, angka, titik, _, -, atau @).');
  }
  return trimmed;
}

function validatePassword(raw: unknown, label = 'Kata sandi'): string {
  if (typeof raw !== 'string') {
    throw new Error(`${label} wajib diisi.`);
  }
  if (raw.length < 6 || raw.length > 128) {
    throw new Error(`${label} harus antara 6 hingga 128 karakter.`);
  }
  return raw;
}

interface CleanProductInput {
  name: string;
  category: string;
  price: number;
  weight: string;
  sizeInfo: string;
  benefits: string;
  usage: string;
  imageUrl: string;
  isFeatured: boolean;
  isActive: boolean;
}

function validateProductBody(body: unknown): CleanProductInput {
  if (typeof body !== 'object' || body === null) {
    throw new Error('Data produk tidak valid.');
  }
  const b = body as Record<string, unknown>;
  const name = typeof b.name === 'string' ? b.name.trim() : '';
  const category = typeof b.category === 'string' ? b.category.trim() : '';
  const weight = (typeof b.weight === 'string' ? b.weight.trim() : '') || '-';
  const sizeInfo = (typeof b.sizeInfo === 'string' ? b.sizeInfo.trim() : '') || '-';
  const benefits = (typeof b.benefits === 'string' ? b.benefits.trim() : '') || '-';
  const usage = (typeof b.usage === 'string' ? b.usage.trim() : '') || '-';
  const imageUrl = typeof b.imageUrl === 'string' ? b.imageUrl.trim() : '';
  const price = Number(b.price);

  if (name.length < 2 || name.length > 120) {
    throw new Error('Nama produk harus antara 2 hingga 120 karakter.');
  }
  if (category.length < 2 || category.length > 60) {
    throw new Error('Kategori harus antara 2 hingga 60 karakter.');
  }
  if (!Number.isFinite(price) || price < 0 || price > 100000000) {
    throw new Error('Harga harus berupa angka antara 0 hingga 100.000.000.');
  }
  if (weight.length > 30) throw new Error('Berat maksimal 30 karakter.');
  if (sizeInfo.length > 60) throw new Error('Ukuran/isi maksimal 60 karakter.');
  if (benefits.length > 2000) throw new Error('Keunggulan produk maksimal 2000 karakter.');
  if (usage.length > 2000) throw new Error('Cara penggunaan maksimal 2000 karakter.');
  if (!isSafeImageSrc(imageUrl)) {
    throw new Error('Foto produk tidak valid atau melebihi batas ukuran.');
  }

  return {
    name,
    category,
    price: Math.round(price),
    weight,
    sizeInfo,
    benefits,
    usage,
    imageUrl,
    isFeatured: Boolean(b.isFeatured),
    isActive: Boolean(b.isActive),
  };
}

interface CleanTestimonialInput {
  customerName: string;
  city: string;
  content: string;
  isVisible: boolean;
  isExample: boolean;
}

function validateTestimonialBody(body: unknown): CleanTestimonialInput {
  if (typeof body !== 'object' || body === null) {
    throw new Error('Data testimoni tidak valid.');
  }
  const b = body as Record<string, unknown>;
  const customerName = typeof b.customerName === 'string' ? b.customerName.trim() : '';
  const city = (typeof b.city === 'string' ? b.city.trim() : '') || '-';
  const content = typeof b.content === 'string' ? b.content.trim() : '';

  if (customerName.length < 2 || customerName.length > 100) {
    throw new Error('Nama customer harus antara 2 hingga 100 karakter.');
  }
  if (city.length > 80) throw new Error('Kota maksimal 80 karakter.');
  if (content.length < 2 || content.length > 1000) {
    throw new Error('Isi testimoni harus antara 2 hingga 1000 karakter.');
  }

  return {
    customerName,
    city,
    content,
    isVisible: Boolean(b.isVisible),
    isExample: Boolean(b.isExample),
  };
}

interface CleanSettingsInput {
  logoUrl: string;
  whatsappNumber: string;
  tiktokUrl: string;
  instagramUrl: string;
}

function validateSettingsBody(body: unknown): CleanSettingsInput {
  if (typeof body !== 'object' || body === null) {
    throw new Error('Data pengaturan tidak valid.');
  }
  const b = body as Record<string, unknown>;
  const logoUrl = typeof b.logoUrl === 'string' ? b.logoUrl.trim() : '';
  const rawWa = typeof b.whatsappNumber === 'string' ? b.whatsappNumber : '';
  const whatsappNumber = rawWa.replace(/[^0-9]/g, '');
  const tiktokUrl = typeof b.tiktokUrl === 'string' ? b.tiktokUrl.trim() : '';
  const instagramUrl = typeof b.instagramUrl === 'string' ? b.instagramUrl.trim() : '';

  if (logoUrl && !isSafeImageSrc(logoUrl)) {
    throw new Error('File logo tidak valid atau melebihi batas ukuran.');
  }
  if (!/^[0-9]{8,20}$/.test(whatsappNumber)) {
    throw new Error('Nomor WhatsApp harus berisi 8–20 digit angka (misalnya 6285646838569).');
  }
  if (!isSafeExternalUrl(tiktokUrl)) {
    throw new Error('Link TikTok harus diawali dengan https:// atau http://');
  }
  if (!isSafeExternalUrl(instagramUrl)) {
    throw new Error('Link Instagram harus diawali dengan https:// atau http://');
  }

  return { logoUrl, whatsappNumber, tiktokUrl, instagramUrl };
}

function mapProductRow(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    name: String(row.name),
    category: String(row.category),
    price: Number(row.price),
    weight: String(row.weight),
    sizeInfo: String(row.size_info),
    benefits: String(row.benefits),
    usage: String(row.usage),
    imageUrl: String(row.image_url),
    isFeatured: Number(row.is_featured) === 1,
    isActive: Number(row.is_active) === 1,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapTestimonialRow(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    customerName: String(row.customer_name),
    city: String(row.city),
    content: String(row.content),
    isVisible: Number(row.is_visible) === 1,
    isExample: Number(row.is_example) === 1,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function getSiteSettings() {
  const row = db
    .prepare('SELECT logo_url, whatsapp_number, tiktok_url, instagram_url, updated_at FROM site_settings WHERE id = 1')
    .get() as Record<string, unknown> | undefined;
  if (!row) return { ...INITIAL_SETTINGS };
  return {
    logoUrl: String(row.logo_url),
    whatsappNumber: String(row.whatsapp_number),
    tiktokUrl: String(row.tiktok_url),
    instagramUrl: String(row.instagram_url),
    updatedAt: String(row.updated_at),
  };
}

// --- Express App ---
const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '2mb' }));

// Public catalog endpoint (only active products & visible testimonials)
app.get('/api/catalog', (_req: Request, res: Response) => {
  const productRows = db
    .prepare('SELECT * FROM products WHERE is_active = 1 ORDER BY sort_order ASC, created_at ASC')
    .all() as Record<string, unknown>[];
  const testimonialRows = db
    .prepare('SELECT * FROM testimonials WHERE is_visible = 1 ORDER BY sort_order ASC, created_at ASC')
    .all() as Record<string, unknown>[];

  res.json({
    products: productRows.map(mapProductRow),
    testimonials: testimonialRows.map(mapTestimonialRow),
    siteSettings: getSiteSettings(),
  });
});

// Public auth status (never leaks username or hash)
app.get('/api/auth/status', (_req: Request, res: Response) => {
  const envCreds = getEnvAdminCredentials();
  if (envCreds) {
    res.json({ configured: true, managedByEnv: true });
    return;
  }
  const stored = getStoredAdmin();
  res.json({ configured: stored !== null, managedByEnv: false });
});

// One-time atomic first-run admin setup (locks immediately once claimed or when env override is set)
app.post('/api/auth/setup', (req: Request, res: Response) => {
  if (!checkAuthRateLimit(req, res)) return;
  if (getEnvAdminCredentials()) {
    res.status(409).json({ error: 'Akun admin sudah diatur melalui pengaturan server.' });
    return;
  }

  try {
    const body = (typeof req.body === 'object' && req.body !== null ? req.body : {}) as Record<
      string,
      unknown
    >;
    const username = validateUsername(body.username);
    const password = validatePassword(body.password, 'Kata sandi');
    const { salt, hash } = hashPassword(password);
    const now = new Date().toISOString();

    db.exec('BEGIN IMMEDIATE');
    let inserted = false;
    try {
      const result = db
        .prepare(
          `INSERT OR IGNORE INTO admin_auth (id, username, password_salt, password_hash, updated_at)
           VALUES (1, ?, ?, ?, ?)`,
        )
        .run(username, salt, hash, now);
      inserted = Number(result.changes) === 1;
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    if (!inserted) {
      res.status(409).json({ error: 'Akun admin sudah dibuat. Silakan login menggunakan username dan kata sandi Anda.' });
      return;
    }

    const token = createSession(username);
    res.status(201).json({ token, username, managedByEnv: false });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Data tidak valid.' });
  }
});

// Login with username & password
app.post('/api/auth/login', (req: Request, res: Response) => {
  if (!checkAuthRateLimit(req, res)) return;
  const body = (typeof req.body === 'object' && req.body !== null ? req.body : {}) as Record<
    string,
    unknown
  >;
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!username || !password || username.length > 60 || password.length > 128) {
    res.status(400).json({ error: 'Username dan kata sandi wajib diisi.' });
    return;
  }

  const envCreds = getEnvAdminCredentials();
  if (envCreds) {
    const userOk = safeEqualText(username.toLowerCase(), envCreds.username.toLowerCase());
    const passOk = safeEqualText(password, envCreds.password);
    if (!userOk || !passOk) {
      res.status(401).json({ error: 'Username atau kata sandi salah.' });
      return;
    }
    const token = createSession(envCreds.username);
    res.json({ token, username: envCreds.username, managedByEnv: true });
    return;
  }

  const stored = getStoredAdmin();
  if (!stored) {
    res.status(409).json({ error: 'Akun admin belum dibuat. Silakan buat username dan kata sandi terlebih dahulu.' });
    return;
  }

  const userOk = safeEqualText(username.toLowerCase(), stored.username.toLowerCase());
  const passOk = verifyPassword(password, stored.password_salt, stored.password_hash);
  if (!userOk || !passOk) {
    res.status(401).json({ error: 'Username atau kata sandi salah.' });
    return;
  }

  const token = createSession(stored.username);
  res.json({ token, username: stored.username, managedByEnv: false });
});

// Logout
app.post('/api/auth/logout', (req: Request, res: Response) => {
  const token = extractBearerToken(req);
  if (token) {
    db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(sha256Hex(token));
  }
  res.json({ ok: true });
});

// Update username and/or password (authenticated)
app.put('/api/auth/credentials', requireAdmin, (req: Request, res: Response) => {
  if (!checkAuthRateLimit(req, res)) return;
  if (getEnvAdminCredentials()) {
    res.status(400).json({
      error:
        'Username dan kata sandi sedang diatur melalui Settings → Secrets (ADMIN_USERNAME / ADMIN_PASSWORD). Ubah langsung di sana.',
    });
    return;
  }

  const stored = getStoredAdmin();
  if (!stored) {
    res.status(404).json({ error: 'Akun admin tidak ditemukan.' });
    return;
  }

  try {
    const body = (typeof req.body === 'object' && req.body !== null ? req.body : {}) as Record<
      string,
      unknown
    >;
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    if (!currentPassword || !verifyPassword(currentPassword, stored.password_salt, stored.password_hash)) {
      res.status(401).json({ error: 'Kata sandi saat ini tidak sesuai.' });
      return;
    }

    const nextUsername =
      typeof body.newUsername === 'string' && body.newUsername.trim()
        ? validateUsername(body.newUsername)
        : stored.username;

    let nextSalt = stored.password_salt;
    let nextHash = stored.password_hash;
    if (typeof body.newPassword === 'string' && body.newPassword.length > 0) {
      const validNewPass = validatePassword(body.newPassword, 'Kata sandi baru');
      const hashed = hashPassword(validNewPass);
      nextSalt = hashed.salt;
      nextHash = hashed.hash;
    }

    const now = new Date().toISOString();
    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare(
        'UPDATE admin_auth SET username = ?, password_salt = ?, password_hash = ?, updated_at = ? WHERE id = 1',
      ).run(nextUsername, nextSalt, nextHash, now);
      db.prepare('DELETE FROM admin_sessions').run();
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }

    const token = createSession(nextUsername);
    res.json({ token, username: nextUsername });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal memperbarui akun admin.' });
  }
});

// Admin: read full catalog (including inactive products & hidden testimonials)
app.get('/api/admin/catalog', requireAdmin, (_req: Request, res: Response) => {
  const productRows = db
    .prepare('SELECT * FROM products ORDER BY sort_order ASC, created_at ASC')
    .all() as Record<string, unknown>[];
  const testimonialRows = db
    .prepare('SELECT * FROM testimonials ORDER BY sort_order ASC, created_at ASC')
    .all() as Record<string, unknown>[];

  res.json({
    username: res.locals.adminUsername,
    managedByEnv: getEnvAdminCredentials() !== null,
    products: productRows.map(mapProductRow),
    testimonials: testimonialRows.map(mapTestimonialRow),
    siteSettings: getSiteSettings(),
  });
});

// Admin: create product
app.post('/api/admin/products', requireAdmin, (req: Request, res: Response) => {
  try {
    const clean = validateProductBody(req.body);
    let id = slugifyId(clean.name);
    const exists = db.prepare('SELECT id FROM products WHERE id = ?').get(id);
    if (exists) {
      id = `${id}-${Date.now().toString(36)}`;
    }
    const maxOrderRow = db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS max_order FROM products').get() as {
      max_order: number;
    };
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO products
       (id, name, category, price, weight, size_info, benefits, usage, image_url, is_featured, is_active, sort_order, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      id,
      clean.name,
      clean.category,
      clean.price,
      clean.weight,
      clean.sizeInfo,
      clean.benefits,
      clean.usage,
      clean.imageUrl,
      clean.isFeatured ? 1 : 0,
      clean.isActive ? 1 : 0,
      Number(maxOrderRow.max_order) + 1,
      now,
      now,
    );
    const created = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Record<string, unknown>;
    res.status(201).json({ product: mapProductRow(created) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal menambah produk.' });
  }
});

// Admin: update product
app.put('/api/admin/products/:id', requireAdmin, (req: Request, res: Response) => {
  const id = String(req.params.id || '');
  if (!ID_REGEX.test(id)) {
    res.status(400).json({ error: 'ID produk tidak valid.' });
    return;
  }
  try {
    const clean = validateProductBody(req.body);
    const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(id);
    const now = new Date().toISOString();
    if (!existing) {
      const maxOrderRow = db
        .prepare('SELECT COALESCE(MAX(sort_order), -1) AS max_order FROM products')
        .get() as { max_order: number };
      db.prepare(
        `INSERT INTO products
         (id, name, category, price, weight, size_info, benefits, usage, image_url, is_featured, is_active, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        id,
        clean.name,
        clean.category,
        clean.price,
        clean.weight,
        clean.sizeInfo,
        clean.benefits,
        clean.usage,
        clean.imageUrl,
        clean.isFeatured ? 1 : 0,
        clean.isActive ? 1 : 0,
        Number(maxOrderRow.max_order) + 1,
        now,
        now,
      );
    } else {
      db.prepare(
        `UPDATE products
         SET name = ?, category = ?, price = ?, weight = ?, size_info = ?, benefits = ?, usage = ?,
             image_url = ?, is_featured = ?, is_active = ?, updated_at = ?
         WHERE id = ?`,
      ).run(
        clean.name,
        clean.category,
        clean.price,
        clean.weight,
        clean.sizeInfo,
        clean.benefits,
        clean.usage,
        clean.imageUrl,
        clean.isFeatured ? 1 : 0,
        clean.isActive ? 1 : 0,
        now,
        id,
      );
    }
    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Record<string, unknown>;
    res.json({ product: mapProductRow(updated) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal memperbarui produk.' });
  }
});

// Admin: delete product
app.delete('/api/admin/products/:id', requireAdmin, (req: Request, res: Response) => {
  const id = String(req.params.id || '');
  if (!ID_REGEX.test(id)) {
    res.status(400).json({ error: 'ID produk tidak valid.' });
    return;
  }
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  res.json({ ok: true });
});

// Admin: create testimonial
app.post('/api/admin/testimonials', requireAdmin, (req: Request, res: Response) => {
  try {
    const clean = validateTestimonialBody(req.body);
    let id = slugifyId(clean.customerName);
    const exists = db.prepare('SELECT id FROM testimonials WHERE id = ?').get(id);
    if (exists) {
      id = `${id}-${Date.now().toString(36)}`;
    }
    const maxOrderRow = db
      .prepare('SELECT COALESCE(MAX(sort_order), -1) AS max_order FROM testimonials')
      .get() as { max_order: number };
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO testimonials
       (id, customer_name, city, content, is_visible, is_example, sort_order, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      id,
      clean.customerName,
      clean.city,
      clean.content,
      clean.isVisible ? 1 : 0,
      clean.isExample ? 1 : 0,
      Number(maxOrderRow.max_order) + 1,
      now,
      now,
    );
    const created = db.prepare('SELECT * FROM testimonials WHERE id = ?').get(id) as Record<
      string,
      unknown
    >;
    res.status(201).json({ testimonial: mapTestimonialRow(created) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal menambah testimoni.' });
  }
});

// Admin: update testimonial
app.put('/api/admin/testimonials/:id', requireAdmin, (req: Request, res: Response) => {
  const id = String(req.params.id || '');
  if (!ID_REGEX.test(id)) {
    res.status(400).json({ error: 'ID testimoni tidak valid.' });
    return;
  }
  try {
    const clean = validateTestimonialBody(req.body);
    const existing = db.prepare('SELECT id FROM testimonials WHERE id = ?').get(id);
    const now = new Date().toISOString();
    if (!existing) {
      const maxOrderRow = db
        .prepare('SELECT COALESCE(MAX(sort_order), -1) AS max_order FROM testimonials')
        .get() as { max_order: number };
      db.prepare(
        `INSERT INTO testimonials
         (id, customer_name, city, content, is_visible, is_example, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        id,
        clean.customerName,
        clean.city,
        clean.content,
        clean.isVisible ? 1 : 0,
        clean.isExample ? 1 : 0,
        Number(maxOrderRow.max_order) + 1,
        now,
        now,
      );
    } else {
      db.prepare(
        `UPDATE testimonials
         SET customer_name = ?, city = ?, content = ?, is_visible = ?, is_example = ?, updated_at = ?
         WHERE id = ?`,
      ).run(
        clean.customerName,
        clean.city,
        clean.content,
        clean.isVisible ? 1 : 0,
        clean.isExample ? 1 : 0,
        now,
        id,
      );
    }
    const updated = db.prepare('SELECT * FROM testimonials WHERE id = ?').get(id) as Record<
      string,
      unknown
    >;
    res.json({ testimonial: mapTestimonialRow(updated) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal memperbarui testimoni.' });
  }
});

// Admin: delete testimonial
app.delete('/api/admin/testimonials/:id', requireAdmin, (req: Request, res: Response) => {
  const id = String(req.params.id || '');
  if (!ID_REGEX.test(id)) {
    res.status(400).json({ error: 'ID testimoni tidak valid.' });
    return;
  }
  db.prepare('DELETE FROM testimonials WHERE id = ?').run(id);
  res.json({ ok: true });
});

// Admin: update site settings
app.put('/api/admin/settings', requireAdmin, (req: Request, res: Response) => {
  try {
    const clean = validateSettingsBody(req.body);
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO site_settings (id, logo_url, whatsapp_number, tiktok_url, instagram_url, updated_at)
       VALUES (1, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         logo_url = excluded.logo_url,
         whatsapp_number = excluded.whatsapp_number,
         tiktok_url = excluded.tiktok_url,
         instagram_url = excluded.instagram_url,
         updated_at = excluded.updated_at`,
    ).run(clean.logoUrl, clean.whatsappNumber, clean.tiktokUrl, clean.instagramUrl, now);
    res.json({ siteSettings: getSiteSettings() });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.' });
  }
});

// Unknown API routes return JSON 404
app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'Endpoint tidak ditemukan.' });
});

// JSON body parse & generic error handler (never leak stack traces)
app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) {
    next(err);
    return;
  }
  const errType =
    err && typeof err === 'object' && 'type' in err ? String((err as { type?: string }).type) : '';
  if (errType === 'entity.too.large') {
    res.status(413).json({ error: 'Ukuran data terlalu besar. Pilih gambar yang lebih kecil.' });
    return;
  }
  if (errType === 'entity.parse.failed') {
    res.status(400).json({ error: 'Format data permintaan tidak valid.' });
    return;
  }
  if (req.path.startsWith('/api')) {
    res.status(500).json({ error: 'Terjadi kesalahan pada server. Silakan coba lagi.' });
    return;
  }
  res.status(500).send('Terjadi kesalahan pada server.');
});

async function startServer() {
  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/^(?!\/api(?:\/|$)).*/, (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HB MR Skin server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
