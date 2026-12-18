import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import {
  buildProductOrderWhatsAppUrl,
  formatPrice,
  formatWeight,
} from '../utils/formatters';
import { SafeImage } from '../components/SafeImage';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { products, siteSettings, loading } = useCatalog();

  const product = products.find((p) => p.id === id && p.isActive);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
          <div className="lg:col-span-6 aspect-square bg-[#FBEFF3] rounded-2xl" />
          <div className="lg:col-span-6 space-y-4">
            <div className="h-4 bg-[#FBEFF3] rounded w-1/4" />
            <div className="h-9 bg-[#FBEFF3] rounded w-2/3" />
            <div className="h-7 bg-[#FBEFF3] rounded w-1/3" />
            <div className="h-32 bg-[#FBEFF3] rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="bg-white border border-[#F2DCE4] rounded-2xl p-10 shadow-[0_6px_24px_rgba(107,31,58,0.04)]">
          <h1 className="font-display text-3xl font-semibold text-[#3E0F22] mb-3">
            Produk Tidak Tersedia
          </h1>
          <p className="text-sm sm:text-base text-[#7D495C] mb-6">
            Produk yang Anda cari sedang tidak aktif atau sudah diperbarui. Silakan lihat daftar produk aktif di katalog.
          </p>
          <Link
            to="/katalog"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-medium bg-[#6B1F3A] text-white rounded-xl hover:bg-[#3E0F22] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Katalog</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-14">
      <div className="mb-6">
        <Link
          to="/katalog"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#7D495C] hover:text-[#6B1F3A] transition-colors py-1"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Katalog Produk</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Foto Besar & Utuh */}
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <div className="bg-white border border-[#F2DCE4] rounded-2xl p-4 sm:p-6 shadow-[0_6px_24px_rgba(107,31,58,0.05)]">
            <div className="aspect-square w-full rounded-xl bg-[#FFF9FA] flex items-center justify-center overflow-hidden">
              <SafeImage
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-full object-contain"
                fallbackLabel={product.name}
              />
            </div>
          </div>
        </div>

        {/* Detail Informasi Produk */}
        <div className="lg:col-span-6 space-y-6">
          <div className="border-b border-[#F2DCE4] pb-6">
            <p className="text-xs font-medium text-[#6B1F3A] mb-2">
              {product.category}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#3E0F22] tracking-tight mb-3">
              {product.name}
            </h1>
            <p className="text-2xl sm:text-3xl font-semibold text-[#6B1F3A] tabular-nums">
              {formatPrice(product.price)}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-4 bg-[#FBEFF3] border border-[#F2DCE4] rounded-2xl p-4 sm:p-5">
            <div>
              <dt className="text-xs text-[#7D495C] mb-1">Berat</dt>
              <dd className="text-sm sm:text-base font-semibold text-[#3E0F22] tabular-nums">
                {formatWeight(product.weight)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#7D495C] mb-1">Ukuran / Isi</dt>
              <dd className="text-sm sm:text-base font-semibold text-[#3E0F22]">
                {product.sizeInfo}
              </dd>
            </div>
          </dl>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#3E0F22]">
              Keunggulan Produk
            </h2>
            <p className="text-sm sm:text-[15px] text-[#7D495C] leading-relaxed whitespace-pre-line">
              {product.benefits}
            </p>
          </section>

          <section className="space-y-2 pt-3 border-t border-[#F2DCE4]">
            <h2 className="text-base font-semibold text-[#3E0F22]">
              Cara Penggunaan
            </h2>
            <p className="text-sm sm:text-[15px] text-[#7D495C] leading-relaxed whitespace-pre-line">
              {product.usage}
            </p>
          </section>

          <div className="pt-4">
            <a
              href={buildProductOrderWhatsAppUrl(
                product.name,
                siteSettings.whatsappNumber,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] text-sm sm:text-base font-medium bg-[#1F8F57] text-white rounded-xl hover:bg-[#187446] transition-colors"
            >
              <MessageCircle className="w-5 h-5 shrink-0" />
              <span>Pesan via WhatsApp</span>
            </a>
            <p className="text-xs text-[#7D495C] mt-3 text-center">
              Pemesanan dan perhitungan ongkos kirim dilayani langsung oleh admin HB MR Skin Palangkaraya.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
