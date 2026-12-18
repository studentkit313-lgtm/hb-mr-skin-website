import {
  CheckCircle2,
  Instagram,
  MessageCircle,
  PackageCheck,
  SearchCheck,
  Truck,
} from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { buildWhatsAppUrl, isSafeExternalUrl } from '../utils/formatters';

const STEPS = [
  {
    number: '01',
    title: 'Pilih Produk',
    description:
      'Pelanggan membuka katalog untuk memilih produk skincare yang diinginkan beserta rincian harga, berat, dan ukurannya.',
    icon: SearchCheck,
  },
  {
    number: '02',
    title: 'Klik "Pesan via WhatsApp"',
    description:
      'Tekan tombol Pesan via WhatsApp pada produk pilihan agar nama produk otomatis terisi pada pesan ke admin.',
    icon: MessageCircle,
  },
  {
    number: '03',
    title: 'Admin Konfirmasi Pesanan dan Alamat',
    description:
      'Admin HB MR Skin akan memeriksa ketersediaan stok, mengonfirmasi jumlah pesanan, serta mencatat alamat pengiriman Anda.',
    icon: CheckCircle2,
  },
  {
    number: '04',
    title: 'Pembayaran dan Pengiriman dari Palangkaraya',
    description:
      'Pembayaran dan pengiriman disepakati langsung bersama admin. Pesanan dikirim langsung dari Palangkaraya, Kalimantan.',
    icon: PackageCheck,
  },
];

export function HowToOrderPage() {
  const { siteSettings } = useCatalog();
  const safeTiktok = isSafeExternalUrl(siteSettings.tiktokUrl) ? siteSettings.tiktokUrl : '';
  const safeInstagram = isSafeExternalUrl(siteSettings.instagramUrl)
    ? siteSettings.instagramUrl
    : '';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-medium text-[#6B1F3A] mb-1.5">
          Panduan Pemesanan Langsung
        </p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#3E0F22] tracking-tight mb-3">
          Cara Pesan Produk HB MR Skin
        </h1>
        <p className="text-sm sm:text-base text-[#7D495C] leading-relaxed">
          Tidak perlu membuat akun atau menggunakan keranjang belanja. Pemesanan dilakukan langsung bersama admin melalui 4 langkah sederhana berikut.
        </p>
      </div>

      {/* 4 Langkah */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <article
              key={step.number}
              className="bg-white border border-[#F2DCE4] rounded-2xl p-6 shadow-[0_6px_24px_rgba(107,31,58,0.04)] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="font-display text-2xl font-semibold text-[#6B1F3A] tabular-nums">
                    {step.number}.
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-[#FBEFF3] text-[#C9A36B] flex items-center justify-center border border-[#F2DCE4]">
                    <Icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                </div>
                <h2 className="text-lg font-semibold text-[#3E0F22] mb-2.5">
                  {step.title}
                </h2>
                <p className="text-sm text-[#7D495C] leading-relaxed">
                  {step.description}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      {/* Kotak Info Ongkos Kirim */}
      <div className="bg-[#FBEFF3] border border-[#E7A1B5]/70 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-4 mb-10">
        <div className="w-11 h-11 rounded-xl bg-white border border-[#F2DCE4] text-[#6B1F3A] flex items-center justify-center shrink-0">
          <Truck className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-semibold text-[#6B1F3A] mb-1">
            Informasi Ongkos Kirim
          </p>
          <p className="text-sm sm:text-base font-medium text-[#3E0F22]">
            Ongkos kirim ditanggung customer dan dihitung sesuai tujuan pengiriman.
          </p>
        </div>
      </div>

      {/* CTA Bawah */}
      <div className="bg-white border border-[#F2DCE4] rounded-2xl p-6 sm:p-8 shadow-[0_6px_24px_rgba(107,31,58,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#3E0F22] mb-1">
            Siap Memesan atau Ingin Bertanya?
          </h2>
          <p className="text-sm text-[#7D495C]">
            Hubungi admin melalui WhatsApp atau kunjungi akun resmi kami.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={buildWhatsAppUrl(siteSettings.whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-medium bg-[#1F8F57] text-white rounded-xl hover:bg-[#187446] transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat WhatsApp</span>
          </a>

          {safeTiktok && (
            <a
              href={safeTiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-medium bg-[#FFF9FA] text-[#6B1F3A] border border-[#E7A1B5] rounded-xl hover:bg-[#FBEFF3] transition-colors whitespace-nowrap"
            >
              <span>TikTok</span>
            </a>
          )}

          {safeInstagram && (
            <a
              href={safeInstagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-medium bg-[#FFF9FA] text-[#6B1F3A] border border-[#E7A1B5] rounded-xl hover:bg-[#FBEFF3] transition-colors whitespace-nowrap"
            >
              <Instagram className="w-4 h-4" />
              <span>Instagram</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
