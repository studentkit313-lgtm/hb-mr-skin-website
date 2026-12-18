import { Product, SiteSettings, Testimonial } from '../types/catalog';

export const INITIAL_SITE_SETTINGS: SiteSettings = {
  logoUrl: '',
  whatsappNumber: '6285646838569',
  tiktokUrl: 'https://www.tiktok.com/@mirra.feb',
  instagramUrl: 'https://www.instagram.com/mira.fy',
};

export const INITIAL_PRODUCTS: Product[] = [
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

export const INITIAL_TESTIMONIALS: Testimonial[] = [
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
