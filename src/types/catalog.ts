export const ADMIN_EMAIL = 'studentkit313@gmail.com';

export const STORE_DEFAULTS = {
  brandName: 'HB MR Skin',
  location: 'Palangkaraya, Kalimantan',
  heroImageUrl: '/assets/aistudio/hbku_c8e4c9c6.png',
  defaultWhatsappNumber: '6285646838569',
  defaultTiktokUrl: 'https://www.tiktok.com/@mirra.feb',
  defaultInstagramUrl: 'https://www.instagram.com/mira.fy',
} as const;

export const VALIDATION_LIMITS = {
  product: {
    nameMin: 2,
    nameMax: 120,
    categoryMin: 2,
    categoryMax: 60,
    priceMin: 0,
    priceMax: 100000000,
    weightMin: 1,
    weightMax: 30,
    sizeMin: 1,
    sizeMax: 60,
    benefitsMin: 1,
    benefitsMax: 2000,
    usageMin: 1,
    usageMax: 2000,
    imageUrlMax: 500000,
  },
  testimonial: {
    customerNameMin: 2,
    customerNameMax: 100,
    cityMin: 1,
    cityMax: 80,
    contentMin: 2,
    contentMax: 1000,
  },
  siteSettings: {
    logoUrlMax: 500000,
    whatsappMin: 8,
    whatsappMax: 20,
    socialUrlMax: 300,
  },
} as const;

export interface Product {
  id: string;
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
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ProductFormInput = Omit<Product, 'id' | 'createdAt' | 'updatedAt'>;

export interface Testimonial {
  id: string;
  customerName: string;
  city: string;
  content: string;
  isVisible: boolean;
  isExample: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type TestimonialFormInput = Omit<Testimonial, 'id' | 'createdAt' | 'updatedAt'>;

export interface SiteSettings {
  logoUrl: string;
  whatsappNumber: string;
  tiktokUrl: string;
  instagramUrl: string;
  updatedAt?: unknown;
}
