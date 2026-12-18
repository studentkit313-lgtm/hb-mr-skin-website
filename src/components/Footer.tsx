import { Link } from 'react-router-dom';
import { Instagram, MapPin, MessageCircle } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { STORE_DEFAULTS } from '../types/catalog';
import {
  buildWhatsAppUrl,
  extractSocialHandle,
  formatWhatsappDisplay,
  isSafeExternalUrl,
} from '../utils/formatters';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const { siteSettings } = useCatalog();
  const safeTiktok = isSafeExternalUrl(siteSettings.tiktokUrl) ? siteSettings.tiktokUrl : '';
  const safeInstagram = isSafeExternalUrl(siteSettings.instagramUrl)
    ? siteSettings.instagramUrl
    : '';
  const tiktokHandle = extractSocialHandle(safeTiktok);
  const instagramHandle = extractSocialHandle(safeInstagram);

  return (
    <footer className="bg-gradient-to-b from-[#3E0F22] to-[#2C0917] text-[#F9E8EE] mt-16 border-t border-[#C9A36B]/30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/15">
          <div className="md:col-span-5 space-y-4">
            <div className="inline-flex items-center">
              <BrandLogo variant="footer" />
            </div>
            <p className="text-xs text-[#E7A1B5] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#C9A36B] shrink-0" />
              <span>{STORE_DEFAULTS.location}</span>
            </p>
            <p className="text-sm text-[#F2D5DF] leading-relaxed max-w-sm">
              Katalog resmi produk perawatan kulit tubuh HB MR Skin. Informasi harga, ukuran, dan rincian produk tersaji lengkap sebelum pemesanan langsung via WhatsApp.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white">Navigasi</h3>
            <ul className="space-y-2 text-sm text-[#F2D5DF]">
              <li>
                <Link to="/" className="hover:text-[#E7A1B5] transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link to="/katalog" className="hover:text-[#E7A1B5] transition-colors">
                  Katalog Produk
                </Link>
              </li>
              <li>
                <Link to="/cara-pesan" className="hover:text-[#E7A1B5] transition-colors">
                  Cara Pesan
                </Link>
              </li>
              <li>
                <Link to="/kontak" className="hover:text-[#E7A1B5] transition-colors">
                  Kontak
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-sm font-semibold text-white">Kontak &amp; Media Sosial</h3>
            <div className="flex flex-col gap-2.5 text-sm">
              <a
                href={buildWhatsAppUrl(siteSettings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 text-[#8BE0B2] font-medium hover:text-white transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>
                  WhatsApp Admin ({formatWhatsappDisplay(siteSettings.whatsappNumber)})
                </span>
              </a>

              {safeTiktok && (
                <a
                  href={safeTiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 text-[#F2D5DF] hover:text-[#E7A1B5] transition-colors"
                >
                  <svg
                    className="w-4 h-4 shrink-0"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                  </svg>
                  <span>{tiktokHandle ? `TikTok (${tiktokHandle})` : 'TikTok'}</span>
                </a>
              )}

              {safeInstagram && (
                <a
                  href={safeInstagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 text-[#F2D5DF] hover:text-[#E7A1B5] transition-colors"
                >
                  <Instagram className="w-4 h-4 shrink-0" />
                  <span>{instagramHandle ? `Instagram (${instagramHandle})` : 'Instagram'}</span>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#DFBAC8]">
          <p>
            © {new Date().getFullYear()} {STORE_DEFAULTS.brandName} · {STORE_DEFAULTS.location}
          </p>
          <Link
            to="/admin-login"
            className="text-[#DFBAC8] hover:text-white transition-colors underline underline-offset-4"
          >
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
