import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle, Quote } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { STORE_DEFAULTS } from '../types/catalog';
import { buildWhatsAppUrl, formatPrice, formatWeight } from '../utils/formatters';
import { SafeImage } from '../components/SafeImage';

export function HomePage() {
  const { products, testimonials, siteSettings, loading } = useCatalog();

  // Maksimal 3 produk yang ditandai unggulan dan aktif
  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 3);
  // 3 testimoni yang ditandai tampil
  const displayedTestimonials = testimonials.slice(0, 3);

  return (
    <div>
      {/* Hero Section: Gradasi halus burgundy ke pink */}
      <section className="bg-gradient-to-br from-[#3E0F22] via-[#6B1F3A] to-[#B76280] text-[#FFF9FA]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium tracking-wide text-[#E7A1B5] mb-4">
                {STORE_DEFAULTS.brandName} · {STORE_DEFAULTS.location}
              </p>
              <h1
                className="font-display font-semibold text-white tracking-tight leading-[1.12] mb-5"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.45rem)',
                  textWrap: 'balance',
                }}
              >
                Skincare Pilihan dengan Harga &amp; Rincian Produk yang Jelas
              </h1>
              <p className="text-base sm:text-lg text-[#FBEFF3]/90 leading-relaxed max-w-xl mb-8">
                Temukan informasi lengkap produk perawatan kulit HB MR Skin—mulai dari foto asli, harga, ukuran isi, hingga cara pemakaian sebelum memesan langsung via WhatsApp.
              </p>

              <div className="flex flex-wrap items-center gap-3.5">
                <Link
                  to="/katalog"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] text-sm font-semibold bg-[#FFF9FA] text-[#6B1F3A] rounded-xl hover:bg-[#FBEFF3] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Lihat Katalog</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={buildWhatsAppUrl(siteSettings.whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] text-sm font-medium bg-[#1F8F57] text-white rounded-xl hover:bg-[#187446] transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Tanya via WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[300px] lg:min-h-[440px] rounded-2xl overflow-hidden bg-[#FFF9FA] border border-[#C9A36B]/40 shadow-[0_18px_45px_rgba(32,6,17,0.32)]">
                <SafeImage
                  src={STORE_DEFAULTS.heroImageUrl}
                  alt="Rangkaian produk skincare HB MR Skin: HB Lotion Malam, HB Lotion Siang, Toner Strong, dan Sabun Susu Dosting"
                  className="w-full h-full object-cover"
                  fallbackLabel="Koleksi HB MR Skin"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Produk Unggulan (latar pink blush lembut) */}
      <section className="bg-[#FBEFF3] border-y border-[#F2DCE4] py-14 lg:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-medium text-[#6B1F3A] mb-1.5">
                Pilihan Utama Pelanggan
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#3E0F22] tracking-tight">
                Produk Unggulan
              </h2>
            </div>
            <Link
              to="/katalog"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#6B1F3A] hover:text-[#3E0F22] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Lihat Semua Produk</span>
              <ArrowRight className="w-4 h-4 text-[#C9A36B]" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="bg-white border border-[#F2DCE4] rounded-2xl p-4 animate-pulse"
                >
                  <div className="aspect-square bg-[#FBEFF3] rounded-xl mb-4" />
                  <div className="h-5 bg-[#FBEFF3] rounded w-2/3 mb-2" />
                  <div className="h-4 bg-[#FBEFF3] rounded w-1/3 mb-4" />
                  <div className="h-10 bg-[#FBEFF3] rounded-lg" />
                </div>
              ))}
            </div>
          ) : featuredProducts.length === 0 ? (
            <div className="bg-white border border-[#F2DCE4] rounded-2xl p-10 text-center">
              <p className="text-sm text-[#7D495C]">
                Belum ada produk unggulan yang ditampilkan. Silakan buka halaman Katalog Produk untuk melihat semua produk yang tersedia.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredProducts.map((product) => (
                <article
                  key={product.id}
                  className="bg-white border border-[#F2DCE4] rounded-2xl p-4 shadow-[0_6px_24px_rgba(107,31,58,0.05)] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <Link
                      to={`/produk/${product.id}`}
                      className="block aspect-square rounded-xl overflow-hidden bg-[#FFF9FA] mb-4"
                    >
                      <SafeImage
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        fallbackLabel={product.name}
                      />
                    </Link>

                    <p className="text-xs text-[#7D495C] mb-1">
                      {product.category} · {product.sizeInfo} · {formatWeight(product.weight)}
                    </p>
                    <h3 className="text-lg font-semibold text-[#3E0F22] leading-snug mb-1.5">
                      {product.name}
                    </h3>
                    <p className="text-base font-semibold text-[#6B1F3A] tabular-nums mb-4">
                      {formatPrice(product.price)}
                    </p>
                  </div>

                  <Link
                    to={`/produk/${product.id}`}
                    className="w-full inline-flex items-center justify-center px-4 py-2.5 min-h-[42px] text-sm font-medium bg-[#6B1F3A] text-white rounded-xl hover:bg-[#3E0F22] transition-colors whitespace-nowrap"
                  >
                    Lihat Detail
                  </Link>
                </article>
              ))}
            </div>
          )}

          <div className="mt-10 text-center">
            <Link
              to="/katalog"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] text-sm font-medium bg-white text-[#6B1F3A] border border-[#E7A1B5] rounded-xl hover:bg-[#FFF9FA] transition-colors whitespace-nowrap"
            >
              <span>Lihat Semua Produk</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Kata Customer (latar krim putih #FFF9FA) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-[#6B1F3A] mb-1.5">
            Pengalaman Pelanggan
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#3E0F22] tracking-tight">
            Kata Customer
          </h2>
        </div>

        {displayedTestimonials.length === 0 ? (
          <div className="bg-white border border-[#F2DCE4] rounded-2xl p-8 text-center">
            <p className="text-sm text-[#7D495C]">
              Belum ada testimoni yang ditampilkan saat ini.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {displayedTestimonials.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-[#F2DCE4] rounded-2xl p-6 shadow-[0_6px_24px_rgba(107,31,58,0.04)] flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <Quote className="w-5 h-5 text-[#C9A36B]" aria-hidden="true" />
                  <p className="text-sm sm:text-[15px] text-[#3E0F22] leading-relaxed">
                    &ldquo;{item.content}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-[#FBEFF3]">
                  <p className="text-sm font-semibold text-[#6B1F3A]">
                    {item.customerName}
                  </p>
                  <p className="text-xs text-[#7D495C] mt-0.5">{item.city}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
