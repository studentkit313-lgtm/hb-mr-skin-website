import { STORE_DEFAULTS } from '../types/catalog';

export function formatPrice(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    return 'Hubungi admin';
  }
  const rounded = Math.round(amount);
  return `Rp ${rounded.toLocaleString('id-ID')}`;
}

export function formatWeight(weight: string): string {
  const trimmed = (weight || '').trim();
  if (!trimmed || trimmed === '-') {
    return '-';
  }
  if (/^\d+(\.\d+)?$/.test(trimmed)) {
    return `${trimmed} gram`;
  }
  return trimmed;
}

export function sanitizeWhatsappNumber(raw: string): string {
  const digits = (raw || '').replace(/[^0-9]/g, '');
  if (!digits) return STORE_DEFAULTS.defaultWhatsappNumber;
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export function formatWhatsappDisplay(intlNumber: string): string {
  const digits = sanitizeWhatsappNumber(intlNumber);
  if (digits.startsWith('62')) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

export function buildWhatsAppUrl(whatsappNumber: string, customMessage?: string): string {
  const cleanNumber = sanitizeWhatsappNumber(whatsappNumber);
  const defaultMsg =
    'Halo Admin HB MR Skin, saya ingin bertanya mengenai produk skincare HB MR Skin.';
  const text = encodeURIComponent(customMessage || defaultMsg);
  return `https://wa.me/${cleanNumber}?text=${text}`;
}

export function buildProductOrderWhatsAppUrl(
  productName: string,
  whatsappNumber: string,
): string {
  const msg = `Halo HB MR Skin, saya ingin memesan ${productName}. Apakah masih tersedia?`;
  return buildWhatsAppUrl(whatsappNumber, msg);
}

export function isSafeExternalUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function extractSocialHandle(url: string): string {
  try {
    const parsed = new URL(url.trim());
    const segments = parsed.pathname.split('/').filter(Boolean);
    const last = segments[0] || '';
    if (!last) return '';
    return last.startsWith('@') ? last : `@${last}`;
  } catch {
    return '';
  }
}

export function isSafeImageSrc(src: string): boolean {
  if (!src || typeof src !== 'string') return false;
  const trimmed = src.trim();
  if (trimmed.startsWith('/assets/')) return true;
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function slugifyId(text: string): string {
  const base = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  const suffix = Math.random().toString(36).slice(2, 7);
  return base ? `${base}-${suffix}` : `item-${suffix}`;
}

export async function compressImageFileToDataUrl(
  file: File,
  maxDimension = 820,
  maxBytes = 420000,
  maxInputBytes = 2 * 1024 * 1024,
  preserveTransparency = false,
): Promise<string> {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Format foto harus berupa PNG atau JPG.');
  }
  if (file.size > maxInputBytes) {
    const maxMb = Math.round(maxInputBytes / (1024 * 1024));
    throw new Error(`Ukuran file maksimal ${maxMb} MB.`);
  }

  const imageBitmap = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Gagal membaca file gambar.'));
    };
    img.src = objectUrl;
  });

  const scale = Math.min(1, maxDimension / Math.max(imageBitmap.width, imageBitmap.height));
  const width = Math.max(1, Math.round(imageBitmap.width * scale));
  const height = Math.max(1, Math.round(imageBitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser tidak mendukung pemrosesan gambar.');
  }
  ctx.drawImage(imageBitmap, 0, 0, width, height);

  if (preserveTransparency && file.type === 'image/png') {
    const pngData = canvas.toDataURL('image/png');
    if (pngData.length <= maxBytes) {
      return pngData;
    }
  }

  let quality = 0.84;
  let dataUrl = canvas.toDataURL('image/jpeg', quality);
  while (dataUrl.length > maxBytes && quality > 0.35) {
    quality -= 0.12;
    dataUrl = canvas.toDataURL('image/jpeg', quality);
  }

  if (dataUrl.length > maxBytes) {
    throw new Error('Ukuran gambar setelah dikecilkan masih terlalu besar. Gunakan gambar lain.');
  }

  return dataUrl;
}
