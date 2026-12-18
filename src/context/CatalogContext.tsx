import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_PRODUCTS,
  INITIAL_SITE_SETTINGS,
  INITIAL_TESTIMONIALS,
} from '../data/initialCatalog';
import {
  Product,
  ProductFormInput,
  SiteSettings,
  Testimonial,
  TestimonialFormInput,
  VALIDATION_LIMITS,
} from '../types/catalog';
import {
  isSafeExternalUrl,
  isSafeImageSrc,
  sanitizeWhatsappNumber,
} from '../utils/formatters';

interface UpdateCredentialsInput {
  currentPassword: string;
  newUsername: string;
  newPassword?: string;
}

interface CatalogContextValue {
  products: Product[];
  allProducts: Product[];
  testimonials: Testimonial[];
  allTestimonials: Testimonial[];
  siteSettings: SiteSettings;
  loading: boolean;
  authLoading: boolean;
  authConfigured: boolean | null;
  managedByEnv: boolean;
  adminUsername: string | null;
  isAdmin: boolean;
  authError: string | null;
  clearAuthError: () => void;
  setupAdmin: (username: string, password: string) => Promise<boolean>;
  loginAdmin: (username: string, password: string) => Promise<boolean>;
  logoutAdmin: () => Promise<void>;
  updateAdminCredentials: (input: UpdateCredentialsInput) => Promise<void>;
  saveProduct: (input: ProductFormInput, existingId?: string) => Promise<string>;
  deleteProduct: (productId: string) => Promise<void>;
  saveTestimonial: (input: TestimonialFormInput, existingId?: string) => Promise<string>;
  deleteTestimonial: (testimonialId: string) => Promise<void>;
  saveSiteSettings: (input: SiteSettings) => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

function validateProductInput(input: ProductFormInput) {
  const L = VALIDATION_LIMITS.product;
  const name = input.name.trim();
  const category = input.category.trim();
  const weight = (input.weight || '-').trim() || '-';
  const sizeInfo = (input.sizeInfo || '-').trim() || '-';
  const benefits = (input.benefits || '-').trim() || '-';
  const usage = (input.usage || '-').trim() || '-';
  const imageUrl = input.imageUrl.trim();
  const price = Number(input.price);

  if (name.length < L.nameMin || name.length > L.nameMax) {
    throw new Error(`Nama produk harus antara ${L.nameMin} hingga ${L.nameMax} karakter.`);
  }
  if (category.length < L.categoryMin || category.length > L.categoryMax) {
    throw new Error(`Kategori harus antara ${L.categoryMin} hingga ${L.categoryMax} karakter.`);
  }
  if (!Number.isFinite(price) || price < L.priceMin || price > L.priceMax) {
    throw new Error(
      `Harga harus berupa angka antara 0 hingga Rp ${L.priceMax.toLocaleString('id-ID')}.`,
    );
  }
  if (weight.length < L.weightMin || weight.length > L.weightMax) {
    throw new Error(`Berat maksimal ${L.weightMax} karakter.`);
  }
  if (sizeInfo.length < L.sizeMin || sizeInfo.length > L.sizeMax) {
    throw new Error(`Ukuran/isi maksimal ${L.sizeMax} karakter.`);
  }
  if (benefits.length < L.benefitsMin || benefits.length > L.benefitsMax) {
    throw new Error(`Keunggulan produk maksimal ${L.benefitsMax} karakter.`);
  }
  if (usage.length < L.usageMin || usage.length > L.usageMax) {
    throw new Error(`Cara penggunaan maksimal ${L.usageMax} karakter.`);
  }
  if (!imageUrl || imageUrl.length > L.imageUrlMax || !isSafeImageSrc(imageUrl)) {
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
    isFeatured: Boolean(input.isFeatured),
    isActive: Boolean(input.isActive),
  };
}

function validateTestimonialInput(input: TestimonialFormInput) {
  const L = VALIDATION_LIMITS.testimonial;
  const customerName = input.customerName.trim();
  const city = (input.city || '-').trim() || '-';
  const content = input.content.trim();

  if (customerName.length < L.customerNameMin || customerName.length > L.customerNameMax) {
    throw new Error(
      `Nama customer harus antara ${L.customerNameMin} hingga ${L.customerNameMax} karakter.`,
    );
  }
  if (city.length < L.cityMin || city.length > L.cityMax) {
    throw new Error(`Kota harus antara ${L.cityMin} hingga ${L.cityMax} karakter.`);
  }
  if (content.length < L.contentMin || content.length > L.contentMax) {
    throw new Error(`Isi testimoni harus antara ${L.contentMin} hingga ${L.contentMax} karakter.`);
  }

  return {
    customerName,
    city,
    content,
    isVisible: Boolean(input.isVisible),
    isExample: Boolean(input.isExample),
  };
}

function validateSiteSettingsInput(input: SiteSettings) {
  const L = VALIDATION_LIMITS.siteSettings;
  const logoUrl = (input.logoUrl || '').trim();
  const whatsappNumber = sanitizeWhatsappNumber(input.whatsappNumber);
  const tiktokUrl = (input.tiktokUrl || '').trim();
  const instagramUrl = (input.instagramUrl || '').trim();

  if (logoUrl && (logoUrl.length > L.logoUrlMax || !isSafeImageSrc(logoUrl))) {
    throw new Error('File logo tidak valid atau melebihi batas ukuran.');
  }
  if (
    whatsappNumber.length < L.whatsappMin ||
    whatsappNumber.length > L.whatsappMax ||
    !/^[0-9]{8,20}$/.test(whatsappNumber)
  ) {
    throw new Error('Nomor WhatsApp harus berisi 8–20 digit angka (misalnya 6285646838569).');
  }
  if (tiktokUrl && (tiktokUrl.length > L.socialUrlMax || !isSafeExternalUrl(tiktokUrl))) {
    throw new Error('Link TikTok harus diawali dengan https:// atau http://');
  }
  if (
    instagramUrl &&
    (instagramUrl.length > L.socialUrlMax || !isSafeExternalUrl(instagramUrl))
  ) {
    throw new Error('Link Instagram harus diawali dengan https:// atau http://');
  }

  return {
    logoUrl,
    whatsappNumber,
    tiktokUrl,
    instagramUrl,
  };
}

async function parseJsonSafe(res: Response): Promise<Record<string, unknown>> {
  try {
    const data = await res.json();
    return typeof data === 'object' && data !== null ? (data as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string | null>(null);
  const [authConfigured, setAuthConfigured] = useState<boolean | null>(null);
  const [managedByEnv, setManagedByEnv] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const [allProducts, setAllProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [allTestimonials, setAllTestimonials] = useState<Testimonial[]>(INITIAL_TESTIMONIALS);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(INITIAL_SITE_SETTINGS);
  const [loading, setLoading] = useState(true);

  const isAdmin = Boolean(authToken && adminUsername);

  const fetchPublicCatalog = useCallback(async () => {
    try {
      const res = await fetch('/api/catalog', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await parseJsonSafe(res);
      if (Array.isArray(data.products)) {
        setAllProducts(data.products as Product[]);
      }
      if (Array.isArray(data.testimonials)) {
        setAllTestimonials(data.testimonials as Testimonial[]);
      }
      if (data.siteSettings && typeof data.siteSettings === 'object') {
        setSiteSettings(data.siteSettings as SiteSettings);
      }
    } catch {
      // Keep fallback data if request fails transiently
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAdminCatalog = useCallback(async (token: string) => {
    const res = await fetch('/api/admin/catalog', {
      cache: 'no-store',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) {
      setAuthToken(null);
      setAdminUsername(null);
      throw new Error('Sesi admin sudah berakhir. Silakan login kembali.');
    }
    const data = await parseJsonSafe(res);
    if (!res.ok) {
      throw new Error(typeof data.error === 'string' ? data.error : 'Gagal memuat data admin.');
    }
    if (Array.isArray(data.products)) {
      setAllProducts(data.products as Product[]);
    }
    if (Array.isArray(data.testimonials)) {
      setAllTestimonials(data.testimonials as Testimonial[]);
    }
    if (data.siteSettings && typeof data.siteSettings === 'object') {
      setSiteSettings(data.siteSettings as SiteSettings);
    }
    if (typeof data.username === 'string') {
      setAdminUsername(data.username);
    }
    setManagedByEnv(Boolean(data.managedByEnv));
  }, []);

  const fetchAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/status', { cache: 'no-store' });
      if (!res.ok) {
        setAuthConfigured(true);
        return;
      }
      const data = await parseJsonSafe(res);
      setAuthConfigured(Boolean(data.configured));
      setManagedByEnv(Boolean(data.managedByEnv));
    } catch {
      setAuthConfigured(true);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPublicCatalog();
    void fetchAuthStatus();
  }, [fetchPublicCatalog, fetchAuthStatus]);

  const products = useMemo(() => allProducts.filter((p) => p.isActive), [allProducts]);
  const testimonials = useMemo(
    () => allTestimonials.filter((t) => t.isVisible),
    [allTestimonials],
  );

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const setupAdmin = useCallback(
    async (username: string, password: string) => {
      setAuthError(null);
      const trimmedUser = username.trim();
      if (!trimmedUser || !password) {
        setAuthError('Username dan kata sandi wajib diisi.');
        return false;
      }
      try {
        const res = await fetch('/api/auth/setup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: trimmedUser, password }),
        });
        const data = await parseJsonSafe(res);
        if (!res.ok) {
          if (res.status === 409) {
            setAuthConfigured(true);
          }
          setAuthError(typeof data.error === 'string' ? data.error : 'Gagal membuat akun admin.');
          return false;
        }
        const token = typeof data.token === 'string' ? data.token : null;
        const user = typeof data.username === 'string' ? data.username : trimmedUser;
        if (!token) {
          setAuthError('Respon server tidak valid.');
          return false;
        }
        await fetchAdminCatalog(token);
        setAuthToken(token);
        setAdminUsername(user);
        setAuthConfigured(true);
        setManagedByEnv(Boolean(data.managedByEnv));
        return true;
      } catch (err) {
        setAuthToken(null);
        setAdminUsername(null);
        setAuthError(
          err instanceof Error && err.message
            ? err.message
            : 'Tidak dapat terhubung ke server. Silakan coba lagi.',
        );
        return false;
      }
    },
    [fetchAdminCatalog],
  );

  const loginAdmin = useCallback(
    async (username: string, password: string) => {
      setAuthError(null);
      const trimmedUser = username.trim();
      if (!trimmedUser || !password) {
        setAuthError('Username dan kata sandi wajib diisi.');
        return false;
      }
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: trimmedUser, password }),
        });
        const data = await parseJsonSafe(res);
        if (!res.ok) {
          if (res.status === 409) {
            setAuthConfigured(false);
          }
          setAuthError(
            typeof data.error === 'string' ? data.error : 'Username atau kata sandi salah.',
          );
          return false;
        }
        const token = typeof data.token === 'string' ? data.token : null;
        const user = typeof data.username === 'string' ? data.username : trimmedUser;
        if (!token) {
          setAuthError('Respon server tidak valid.');
          return false;
        }
        await fetchAdminCatalog(token);
        setAuthToken(token);
        setAdminUsername(user);
        setAuthConfigured(true);
        setManagedByEnv(Boolean(data.managedByEnv));
        return true;
      } catch (err) {
        setAuthToken(null);
        setAdminUsername(null);
        setAuthError(
          err instanceof Error && err.message
            ? err.message
            : 'Tidak dapat terhubung ke server. Silakan coba lagi.',
        );
        return false;
      }
    },
    [fetchAdminCatalog],
  );

  const logoutAdmin = useCallback(async () => {
    const token = authToken;
    setAuthToken(null);
    setAdminUsername(null);
    setAuthError(null);
    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Ignore network errors on logout
      }
    }
    await fetchPublicCatalog();
  }, [authToken, fetchPublicCatalog]);

  const authorizedFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      if (!authToken) {
        throw new Error('Sesi admin tidak aktif. Silakan login kembali.');
      }
      const headers = new Headers(options.headers);
      headers.set('Authorization', `Bearer ${authToken}`);
      if (options.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const res = await fetch(url, { ...options, headers });
      const data = await parseJsonSafe(res);
      if (res.status === 401) {
        setAuthToken(null);
        setAdminUsername(null);
        throw new Error(
          typeof data.error === 'string'
            ? data.error
            : 'Sesi admin sudah berakhir. Silakan login kembali.',
        );
      }
      if (!res.ok) {
        throw new Error(typeof data.error === 'string' ? data.error : 'Permintaan gagal diproses.');
      }
      return data;
    },
    [authToken],
  );

  const updateAdminCredentials = useCallback(
    async (input: UpdateCredentialsInput) => {
      if (!authToken) {
        throw new Error('Sesi admin tidak aktif. Silakan login kembali.');
      }
      const res = await fetch('/api/auth/credentials', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          currentPassword: input.currentPassword,
          newUsername: input.newUsername.trim(),
          newPassword: input.newPassword || '',
        }),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error(
          typeof data.error === 'string' ? data.error : 'Gagal memperbarui akun admin.',
        );
      }
      if (typeof data.token === 'string') {
        setAuthToken(data.token);
      }
      if (typeof data.username === 'string') {
        setAdminUsername(data.username);
      }
    },
    [authToken],
  );

  const saveProduct = useCallback(
    async (input: ProductFormInput, existingId?: string) => {
      const clean = validateProductInput(input);
      const url = existingId
        ? `/api/admin/products/${encodeURIComponent(existingId)}`
        : '/api/admin/products';
      const data = await authorizedFetch(url, {
        method: existingId ? 'PUT' : 'POST',
        body: JSON.stringify(clean),
      });
      const saved = data.product as Product | undefined;
      if (saved) {
        setAllProducts((prev) => {
          const exists = prev.some((p) => p.id === saved.id);
          return exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [...prev, saved];
        });
        return saved.id;
      }
      if (authToken) await fetchAdminCatalog(authToken);
      return existingId || '';
    },
    [authorizedFetch, authToken, fetchAdminCatalog],
  );

  const deleteProduct = useCallback(
    async (productId: string) => {
      await authorizedFetch(`/api/admin/products/${encodeURIComponent(productId)}`, {
        method: 'DELETE',
      });
      setAllProducts((prev) => prev.filter((p) => p.id !== productId));
    },
    [authorizedFetch],
  );

  const saveTestimonial = useCallback(
    async (input: TestimonialFormInput, existingId?: string) => {
      const clean = validateTestimonialInput(input);
      const url = existingId
        ? `/api/admin/testimonials/${encodeURIComponent(existingId)}`
        : '/api/admin/testimonials';
      const data = await authorizedFetch(url, {
        method: existingId ? 'PUT' : 'POST',
        body: JSON.stringify(clean),
      });
      const saved = data.testimonial as Testimonial | undefined;
      if (saved) {
        setAllTestimonials((prev) => {
          const exists = prev.some((t) => t.id === saved.id);
          return exists ? prev.map((t) => (t.id === saved.id ? saved : t)) : [...prev, saved];
        });
        return saved.id;
      }
      if (authToken) await fetchAdminCatalog(authToken);
      return existingId || '';
    },
    [authorizedFetch, authToken, fetchAdminCatalog],
  );

  const deleteTestimonial = useCallback(
    async (testimonialId: string) => {
      await authorizedFetch(`/api/admin/testimonials/${encodeURIComponent(testimonialId)}`, {
        method: 'DELETE',
      });
      setAllTestimonials((prev) => prev.filter((t) => t.id !== testimonialId));
    },
    [authorizedFetch],
  );

  const saveSiteSettings = useCallback(
    async (input: SiteSettings) => {
      const clean = validateSiteSettingsInput(input);
      const data = await authorizedFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(clean),
      });
      if (data.siteSettings && typeof data.siteSettings === 'object') {
        setSiteSettings(data.siteSettings as SiteSettings);
      }
    },
    [authorizedFetch],
  );

  const value: CatalogContextValue = {
    products,
    allProducts,
    testimonials,
    allTestimonials,
    siteSettings,
    loading,
    authLoading,
    authConfigured,
    managedByEnv,
    adminUsername,
    isAdmin,
    authError,
    clearAuthError,
    setupAdmin,
    loginAdmin,
    logoutAdmin,
    updateAdminCredentials,
    saveProduct,
    deleteProduct,
    saveTestimonial,
    deleteTestimonial,
    saveSiteSettings,
  };

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog must be used inside CatalogProvider');
  }
  return ctx;
}
