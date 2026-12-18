import { Instagram, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { STORE_DEFAULTS } from '../types/catalog';
import {
  buildWhatsAppUrl,
  extractSocialHandle,
  formatWhatsappDisplay,
  isSafeExternalUrl,
} from '../utils/formatters';
import { BrandLogo } from '../components/BrandLogo';

export function ContactPage() {
  const { siteSettings } = useCatalog();
  const safeTiktok = isSafeExternalUrl(siteSettings.tiktokUrl) ? siteSettings.tiktokUrl : '';
  const safeInstagram = isSafeExternalUrl(siteSettings.instagramUrl)
    ? siteSettings.instagramUrl
    : '';
  const tiktokHandle = extractSocialHandle(safeTiktok);
  const instagramHandle = extractSocialHandle(safeInstagram);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-medium text-[#6B1F3A] mb-1.5">
          Layanan Pelanggan Resmi
        </p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#3E0F22] tracking-tight mb-3">
          Kontak HB MR Skin
        </h1>
        <p className="text-sm sm:text-base text-[#7D495C] leading-relaxed">
          Hubungi admin resmi kami untuk pemesanan produk, cek ketersediaan stok, atau pertanyaan seputar rincian produk.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch">
        <div className="md:col-span-7 bg-white border border-[#F2DCE4] rounded-2xl p-6 sm:p-8 shadow-[0_6px_24px_rgba(107,31,58,0.05)] flex flex-col justify-between gap-8">
          <div className="space-y-6">
            <div className="pb-6 border-b border-[#FBEFF3]">
              <p className="text-xs text-[#7D495C] mb-2">Usaha Skincare</p>
              <BrandLogo variant="login" />
            </div>

            <dl className="space-y-5">
              <div className="flex items-start gap-3.5">
                <MapPin className="w-5 h-5 text-[#C9A36B] mt-0.5 shrink-0" />
                <div>
                  <dt className="text-xs text-[#7D495C] mb-0.5">Kota Usaha</dt>
                  <dd className="text-base font-semibold text-[#3E0F22]">
                    {STORE_DEFAULTS.location}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="w-5 h-5 text-[#C9A36B] mt-0.5 shrink-0" />
                <div>
                  <dt className="text-xs text-[#7D495C] mb-0.5">Nomor WhatsApp Admin</dt>
                  <dd className="text-base font-semibold text-[#3E0F22] tabular-nums">
                    {formatWhatsappDisplay(siteSettings.whatsappNumber)}
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="pt-4 border-t border-[#FBEFF3]">
            <a
              href={buildWhatsAppUrl(siteSettings.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] text-sm sm:text-base font-medium bg-[#1F8F57] text-white rounded-xl hover:bg-[#187446] transition-colors"
            >
              <MessageCircle className="w-5 h-5 shrink-0" />
              <span>Chat WhatsApp Sekarang</span>
            </a>
          </div>
        </div>

        <div className="md:col-span-5 bg-[#FBEFF3] border border-[#F2DCE4] rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#3E0F22]">
              Media Sosial Resmi
            </h2>
            <p className="text-sm text-[#7D495C] leading-relaxed">
              Ikuti pembaruan produk dan informasi terbaru HB MR Skin melalui kanal resmi berikut.
            </p>
          </div>

          <div className="space-y-3">
            <a
              href={buildWhatsAppUrl(siteSettings.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-between px-4 py-3.5 min-h-[48px] bg-white border border-[#F2DCE4] rounded-xl text-sm font-medium text-[#3E0F22] hover:border-[#1F8F57] transition-colors"
            >
              <span className="inline-flex items-center gap-3">
                <MessageCircle className="w-4 h-4 text-[#1F8F57]" />
                <span>WhatsApp ({formatWhatsappDisplay(siteSettings.whatsappNumber)})</span>
              </span>
              <span className="text-xs font-semibold text-[#1F8F57]">Buka</span>
            </a>

            {safeTiktok && (
              <a
                href={safeTiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between px-4 py-3.5 min-h-[48px] bg-white border border-[#F2DCE4] rounded-xl text-sm font-medium text-[#3E0F22] hover:border-[#6B1F3A] transition-colors"
              >
                <span className="inline-flex items-center gap-3">
                  <svg
                    className="w-4 h-4 text-[#6B1F3A]"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                  </svg>
                  <span>{tiktokHandle ? `TikTok (${tiktokHandle})` : 'TikTok'}</span>
                </span>
                <span className="text-xs font-semibold text-[#6B1F3A]">Kunjungi</span>
              </a>
            )}

            {safeInstagram && (
              <a
                href={safeInstagram}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between px-4 py-3.5 min-h-[48px] bg-white border border-[#F2DCE4] rounded-xl text-sm font-medium text-[#3E0F22] hover:border-[#6B1F3A] transition-colors"
              >
                <span className="inline-flex items-center gap-3">
                  <Instagram className="w-4 h-4 text-[#6B1F3A]" />
                  <span>{instagramHandle ? `Instagram (${instagramHandle})` : 'Instagram'}</span>
                </span>
                <span className="text-xs font-semibold text-[#6B1F3A]">Kunjungi</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
