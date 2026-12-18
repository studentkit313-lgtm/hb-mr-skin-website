import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import {
  INITIAL_PRODUCTS,
  INITIAL_SITE_SETTINGS,
  INITIAL_TESTIMONIALS,
} from '../data/initialCatalog';
import {
  ADMIN_EMAIL,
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
  slugifyId,
} from '../utils/formatters';

interface CatalogContextValue {
  products: Product[];
  allProducts: Product[];
  testimonials: Testimonial[];
  allTestimonials: Testimonial[];
  siteSettings: SiteSettings;
  loading: boolean;
  authLoading: boolean;
  user: User | null;
  isAdmin: boolean;
  configuredAdminEmail: string;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<boolean>;
  signOutAdmin: () => Promise<void>;
  updateAdminEmail: (newEmail: string) => Promise<{ signedOut: boolean }>;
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

function getFirebaseErrorCode(err: unknown): string {
  return typeof err === 'object' && err !== null && 'code' in err
    ? String((err as { code: unknown }).code)
    : '';
}

function mapFirebaseAuthError(err: unknown): string {
  const code = getFirebaseErrorCode(err);
  switch (code) {
    case 'auth/popup-blocked':
      return 'Jendela login Google diblokir oleh browser Anda. Izinkan pop-up untuk situs ini lalu klik tombol Masuk kembali.';
    case 'auth/unauthorized-domain':
      return 'Domain situs ini belum terdaftar untuk login Google.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan masuk. Tunggu beberapa saat lalu coba lagi.';
    case 'auth/network-request-failed':
      return 'Koneksi internet bermasalah. Periksa jaringan Anda dan coba lagi.';
    default:
      return err instanceof Error ? err.message : 'Gagal masuk. Silakan coba lagi.';
  }
}

type AdminCheckStatus = 'ok' | 'unverified' | 'not_admin';

async function checkIsAuthorizedAdmin(firebaseUser: User): Promise<AdminCheckStatus> {
  const emailLower = (
    firebaseUser.email ||
    firebaseUser.providerData?.find((p) => p.email)?.email ||
    ''
  )
    .trim()
    .toLowerCase();

  if (!firebaseUser.emailVerified) {
    return 'unverified';
  }
  if (emailLower === ADMIN_EMAIL.toLowerCase()) {
    return 'ok';
  }
  try {
    const accessSnap = await getDoc(doc(db, 'config', 'access'));
    if (accessSnap.exists()) {
      const configured = String(accessSnap.data()?.adminEmail || '').trim().toLowerCase();
      if (configured && configured === emailLower) {
        return 'ok';
      }
    }
  } catch {
    // Not authorized to read config/access
  }
  try {
    const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
    if (adminSnap.exists()) {
      return 'ok';
    }
  } catch {
    // Not listed in admins/{uid}
  }
  return 'not_admin';
}

function getUnauthorizedMessage(firebaseUser: User, status: AdminCheckStatus): string {
  const selectedEmail =
    firebaseUser.email ||
    firebaseUser.providerData?.find((p) => p.email)?.email ||
    'akun yang dipilih';
  if (status === 'unverified') {
    return `Email Google (${selectedEmail}) belum terverifikasi. Gunakan akun Google yang sudah terverifikasi.`;
  }
  return `Akun Google ${selectedEmail} belum terdaftar sebagai admin HB MR Skin. Klik "Masuk dengan Google" lagi lalu pilih akun admin yang benar.`;
}

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdminRecordVerified, setIsAdminRecordVerified] = useState(false);
  const [configuredAdminEmail, setConfiguredAdminEmail] = useState<string>(ADMIN_EMAIL);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [dbTestimonials, setDbTestimonials] = useState<Testimonial[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(INITIAL_SITE_SETTINGS);
  const [isSeeded, setIsSeeded] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const seedAttemptedRef = useRef(false);

  const isAdmin = Boolean(user && user.emailVerified && isAdminRecordVerified);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setIsAdminRecordVerified(false);
        setConfiguredAdminEmail(ADMIN_EMAIL);
        setUser(null);
        setAuthLoading(false);
        return;
      }

      const status = await checkIsAuthorizedAdmin(firebaseUser);
      if (status === 'ok') {
        setIsAdminRecordVerified(true);
        setUser(firebaseUser);
        setAuthLoading(false);
        return;
      }

      const errorMsg = getUnauthorizedMessage(firebaseUser, status);
      await signOut(auth);
      setIsAdminRecordVerified(false);
      setUser(null);
      setAuthError(errorMsg);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  // Load configured active admin email once verified admin is signed in
  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    getDoc(doc(db, 'config', 'access'))
      .then((snap) => {
        if (!active) return;
        const email = snap.exists() ? String(snap.data()?.adminEmail || '').trim().toLowerCase() : '';
        setConfiguredAdminEmail(email || ADMIN_EMAIL);
      })
      .catch(() => {
        if (active) setConfiguredAdminEmail(ADMIN_EMAIL);
      });
    return () => {
      active = false;
    };
  }, [isAdmin]);

  useEffect(() => {
    let active = true;
    getDoc(doc(db, 'meta', 'seed_v2'))
      .then((snap) => {
        if (active) {
          setIsSeeded(snap.exists() && snap.data()?.seeded === true);
        }
      })
      .catch(() => {
        if (active) setIsSeeded(false);
      });
    return () => {
      active = false;
    };
  }, [isAdmin]);

  // Seed initial dataset once when verified admin first signs in
  useEffect(() => {
    if (!isAdmin || !user || seedAttemptedRef.current) return;
    seedAttemptedRef.current = true;

    (async () => {
      try {
        const seedDocRef = doc(db, 'meta', 'seed_v2');
        const seedSnap = await getDoc(seedDocRef);
        if (seedSnap.exists() && seedSnap.data()?.seeded === true) {
          setIsSeeded(true);
          return;
        }

        const existingProducts = await getDocs(collection(db, 'products'));
        const existingTestimonials = await getDocs(collection(db, 'testimonials'));
        const settingsSnap = await getDoc(doc(db, 'settings', 'site'));
        const adminSnap = await getDoc(doc(db, 'admins', user.uid));

        const isExactV2Product = (d: Record<string, unknown>) => {
          const required = [
            'name',
            'category',
            'price',
            'weight',
            'sizeInfo',
            'benefits',
            'usage',
            'imageUrl',
            'isFeatured',
            'isActive',
            'createdAt',
            'updatedAt',
          ];
          const keys = Object.keys(d);
          return (
            keys.length === required.length &&
            required.every((k) => k in d) &&
            d.createdAt != null
          );
        };

        const isExactV2Testimonial = (d: Record<string, unknown>) => {
          const required = [
            'customerName',
            'city',
            'content',
            'isVisible',
            'isExample',
            'createdAt',
            'updatedAt',
          ];
          const keys = Object.keys(d);
          return (
            keys.length === required.length &&
            required.every((k) => k in d) &&
            d.createdAt != null
          );
        };

        // Clean up any legacy v1 or incomplete documents before batch commit
        for (const prodDoc of existingProducts.docs) {
          const data = prodDoc.data();
          if (!isExactV2Product(data)) {
            await deleteDoc(doc(db, 'products', prodDoc.id));
            const matchingInit = INITIAL_PRODUCTS.find((p) => p.id === prodDoc.id);
            const migrated = matchingInit || {
              name: String(data.name || 'Produk'),
              category: String(data.category || 'Lainnya'),
              price: Number(data.price || 0),
              weight: data.weightGrams ? String(data.weightGrams) : '-',
              sizeInfo: String(data.sizeInfo || '-'),
              benefits: String(data.benefits || '-'),
              usage: String(data.usage || '-'),
              imageUrl: String(data.imageUrl || INITIAL_PRODUCTS[0].imageUrl),
              isFeatured: Boolean(data.isFeatured),
              isActive: Boolean(data.isActive),
            };
            await setDoc(doc(db, 'products', prodDoc.id), {
              name: migrated.name,
              category: migrated.category,
              price: migrated.price,
              weight: migrated.weight,
              sizeInfo: migrated.sizeInfo,
              benefits: migrated.benefits,
              usage: migrated.usage,
              imageUrl: migrated.imageUrl,
              isFeatured: migrated.isFeatured,
              isActive: migrated.isActive,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }

        for (const testDoc of existingTestimonials.docs) {
          const data = testDoc.data();
          if (!isExactV2Testimonial(data)) {
            await deleteDoc(doc(db, 'testimonials', testDoc.id));
            await setDoc(doc(db, 'testimonials', testDoc.id), {
              customerName: String(data.customerName || 'Pelanggan'),
              city: String(data.city || 'Palangkaraya'),
              content: String(data.content || '-'),
              isVisible: Boolean(data.isVisible),
              isExample: Boolean(data.isExample),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }

        const batch = writeBatch(db);

        if (existingProducts.empty) {
          for (const item of INITIAL_PRODUCTS) {
            batch.set(doc(db, 'products', item.id), {
              name: item.name,
              category: item.category,
              price: item.price,
              weight: item.weight,
              sizeInfo: item.sizeInfo,
              benefits: item.benefits,
              usage: item.usage,
              imageUrl: item.imageUrl,
              isFeatured: item.isFeatured,
              isActive: item.isActive,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }

        if (existingTestimonials.empty) {
          for (const item of INITIAL_TESTIMONIALS) {
            batch.set(doc(db, 'testimonials', item.id), {
              customerName: item.customerName,
              city: item.city,
              content: item.content,
              isVisible: item.isVisible,
              isExample: item.isExample,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }

        if (!settingsSnap.exists()) {
          batch.set(doc(db, 'settings', 'site'), {
            ...INITIAL_SITE_SETTINGS,
            updatedAt: serverTimestamp(),
          });
        }

        batch.set(seedDocRef, {
          seeded: true,
          seededAt: serverTimestamp(),
        });

        if (!adminSnap.exists() && user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
          batch.set(doc(db, 'admins', user.uid), {
            email: user.email || ADMIN_EMAIL,
            role: 'admin',
            createdAt: serverTimestamp(),
          });
        }

        await batch.commit();
        setIsSeeded(true);
      } catch (err) {
        console.error('Seed initialization warning:', err);
      }
    })();
  }, [isAdmin, user]);

  // Listen to public Site Settings (logo, WhatsApp, TikTok, Instagram)
  useEffect(() => {
    const unsubSettings = onSnapshot(
      doc(db, 'settings', 'site'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setSiteSettings({
            logoUrl: String(data.logoUrl || ''),
            whatsappNumber: String(
              data.whatsappNumber || INITIAL_SITE_SETTINGS.whatsappNumber,
            ),
            tiktokUrl: String(data.tiktokUrl ?? INITIAL_SITE_SETTINGS.tiktokUrl),
            instagramUrl: String(data.instagramUrl ?? INITIAL_SITE_SETTINGS.instagramUrl),
            updatedAt: data.updatedAt,
          });
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'settings/site');
      },
    );
    return () => unsubSettings();
  }, []);

  // Real-time Products & Testimonials Subscriptions
  useEffect(() => {
    if (authLoading) return;

    setLoading(true);
    let productsLoaded = false;
    let testimonialsLoaded = false;

    const markLoaded = () => {
      if (productsLoaded && testimonialsLoaded) {
        setLoading(false);
      }
    };

    const productsQuery = isAdmin
      ? collection(db, 'products')
      : query(collection(db, 'products'), where('isActive', '==', true));

    const testimonialsQuery = isAdmin
      ? collection(db, 'testimonials')
      : query(collection(db, 'testimonials'), where('isVisible', '==', true));

    const unsubProducts = onSnapshot(
      productsQuery,
      (snapshot) => {
        const list: Product[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name || ''),
            category: String(data.category || ''),
            price: Number(data.price || 0),
            weight: String(data.weight || '-'),
            sizeInfo: String(data.sizeInfo || '-'),
            benefits: String(data.benefits || '-'),
            usage: String(data.usage || '-'),
            imageUrl: String(data.imageUrl || ''),
            isFeatured: Boolean(data.isFeatured),
            isActive: Boolean(data.isActive),
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          };
        });
        setDbProducts(list);
        productsLoaded = true;
        markLoaded();
      },
      (error) => {
        productsLoaded = true;
        markLoaded();
        handleFirestoreError(error, OperationType.LIST, 'products');
      },
    );

    const unsubTestimonials = onSnapshot(
      testimonialsQuery,
      (snapshot) => {
        const list: Testimonial[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            customerName: String(data.customerName || ''),
            city: String(data.city || '-'),
            content: String(data.content || ''),
            isVisible: Boolean(data.isVisible),
            isExample: Boolean(data.isExample),
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          };
        });
        setDbTestimonials(list);
        testimonialsLoaded = true;
        markLoaded();
      },
      (error) => {
        testimonialsLoaded = true;
        markLoaded();
        handleFirestoreError(error, OperationType.LIST, 'testimonials');
      },
    );

    return () => {
      unsubProducts();
      unsubTestimonials();
    };
  }, [authLoading, isAdmin]);

  const allProducts = useMemo(() => {
    if (isSeeded === false && dbProducts.length === 0) {
      return INITIAL_PRODUCTS;
    }
    return dbProducts;
  }, [dbProducts, isSeeded]);

  const products = useMemo(() => {
    return allProducts.filter((p) => p.isActive);
  }, [allProducts]);

  const allTestimonials = useMemo(() => {
    if (isSeeded === false && dbTestimonials.length === 0) {
      return INITIAL_TESTIMONIALS;
    }
    return dbTestimonials;
  }, [dbTestimonials, isSeeded]);

  const testimonials = useMemo(() => {
    return allTestimonials.filter((t) => t.isVisible);
  }, [allTestimonials]);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const status = await checkIsAuthorizedAdmin(cred.user);
      if (status !== 'ok') {
        const errorMsg = getUnauthorizedMessage(cred.user, status);
        await signOut(auth);
        setAuthError(errorMsg);
        return false;
      }
      setUser(cred.user);
      setIsAdminRecordVerified(true);
      setAuthLoading(false);
      return true;
    } catch (err) {
      const code = getFirebaseErrorCode(err);
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return false;
      }
      setAuthError(mapFirebaseAuthError(err));
      return false;
    }
  }, []);

  const signOutAdmin = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const updateAdminEmail = useCallback(async (newEmail: string) => {
    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.email) {
      throw new Error('Sesi admin tidak ditemukan.');
    }
    const cleanEmail = newEmail.trim().toLowerCase();
    if (!cleanEmail || cleanEmail.length < 5 || cleanEmail.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error('Format alamat email tidak valid.');
    }
    const path = 'config/access';
    try {
      await setDoc(doc(db, 'config', 'access'), {
        adminEmail: cleanEmail,
        updatedAt: serverTimestamp(),
      });
      setConfiguredAdminEmail(cleanEmail);
      const currentEmail = currentUser.email.toLowerCase();
      const isOwnerBackup = currentEmail === ADMIN_EMAIL.toLowerCase();
      if (!isOwnerBackup && cleanEmail !== currentEmail) {
        await signOut(auth);
        return { signedOut: true };
      }
      return { signedOut: false };
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }, []);

  const saveProduct = useCallback(async (input: ProductFormInput, existingId?: string) => {
    const clean = validateProductInput(input);
    const baseId = existingId || slugifyId(clean.name);
    let targetId = baseId;
    try {
      if (existingId) {
        const ref = doc(db, 'products', existingId);
        const snap = await getDoc(ref);
        const data = snap.exists() ? snap.data() : null;
        const expectedKeys = [
          'name',
          'category',
          'price',
          'weight',
          'sizeInfo',
          'benefits',
          'usage',
          'imageUrl',
          'isFeatured',
          'isActive',
          'createdAt',
          'updatedAt',
        ];
        const isValidExisting =
          data !== null &&
          Object.keys(data).length === expectedKeys.length &&
          expectedKeys.every((k) => k in data) &&
          data.createdAt != null;

        if (!data) {
          await setDoc(ref, {
            ...clean,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else if (!isValidExisting) {
          await deleteDoc(ref);
          await setDoc(ref, {
            ...clean,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(ref, {
            ...clean,
            updatedAt: serverTimestamp(),
          });
        }
      } else {
        const existingSnap = await getDoc(doc(db, 'products', targetId));
        if (existingSnap.exists()) {
          targetId = `${baseId}-${Date.now().toString(36)}`;
        }
        await setDoc(doc(db, 'products', targetId), {
          ...clean,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      return targetId;
    } catch (err) {
      handleFirestoreError(
        err,
        existingId ? OperationType.UPDATE : OperationType.CREATE,
        `products/${targetId}`,
      );
    }
  }, []);

  const deleteProduct = useCallback(async (productId: string) => {
    const path = `products/${productId}`;
    try {
      await deleteDoc(doc(db, 'products', productId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }, []);

  const saveTestimonial = useCallback(async (input: TestimonialFormInput, existingId?: string) => {
    const clean = validateTestimonialInput(input);
    const baseId = existingId || slugifyId(clean.customerName);
    let targetId = baseId;
    try {
      if (existingId) {
        const ref = doc(db, 'testimonials', existingId);
        const snap = await getDoc(ref);
        const data = snap.exists() ? snap.data() : null;
        const expectedKeys = [
          'customerName',
          'city',
          'content',
          'isVisible',
          'isExample',
          'createdAt',
          'updatedAt',
        ];
        const isValidExisting =
          data !== null &&
          Object.keys(data).length === expectedKeys.length &&
          expectedKeys.every((k) => k in data) &&
          data.createdAt != null;

        if (!data) {
          await setDoc(ref, {
            ...clean,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else if (!isValidExisting) {
          await deleteDoc(ref);
          await setDoc(ref, {
            ...clean,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(ref, {
            ...clean,
            updatedAt: serverTimestamp(),
          });
        }
      } else {
        const existingSnap = await getDoc(doc(db, 'testimonials', targetId));
        if (existingSnap.exists()) {
          targetId = `${baseId}-${Date.now().toString(36)}`;
        }
        await setDoc(doc(db, 'testimonials', targetId), {
          ...clean,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      return targetId;
    } catch (err) {
      handleFirestoreError(
        err,
        existingId ? OperationType.UPDATE : OperationType.CREATE,
        `testimonials/${targetId}`,
      );
    }
  }, []);

  const deleteTestimonial = useCallback(async (testimonialId: string) => {
    const path = `testimonials/${testimonialId}`;
    try {
      await deleteDoc(doc(db, 'testimonials', testimonialId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }, []);

  const saveSiteSettings = useCallback(async (input: SiteSettings) => {
    const clean = validateSiteSettingsInput(input);
    const path = 'settings/site';
    try {
      await setDoc(doc(db, 'settings', 'site'), {
        ...clean,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }, []);

  const value: CatalogContextValue = {
    products,
    allProducts,
    testimonials,
    allTestimonials,
    siteSettings,
    loading,
    authLoading,
    user,
    isAdmin,
    configuredAdminEmail,
    authError,
    clearAuthError,
    signInWithGoogle,
    signOutAdmin,
    updateAdminEmail,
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
