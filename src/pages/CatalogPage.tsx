import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Search, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import {
  buildProductOrderWhatsAppUrl,
  formatPrice,
  formatWeight,
} from '../utils/formatters';
import { SafeImage } from '../components/SafeImage';

export function CatalogPage() {
  const { products, siteSettings, loading } = useCatalog();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
    return ['Semua', ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    return products.filter((product) => {
      if (!product.isActive) return false;
      const matchesCategory =
        selectedCategory === 'Semua' || product.category === selectedCategory;
      const matchesSearch =
        keyword === '' ||
        product.name.toLowerCase().includes(keyword) ||
        product.category.toLowerCase().includes(keyword);
      return matchesCategory && matchesSearch;
    });
  }, [products, searchTerm, selectedCategory]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="max-w-2xl mb-8">
        <p className="text-xs font-medium text-[#6B1F3A] mb-1.5">
          Informasi Produk &amp; Harga Resmi
        </p>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#3E0F22] tracking-tight mb-3">
          Katalog Produk HB MR Skin
        </h1>
        <p className="text-sm sm:text-base text-[#7D495C] leading-relaxed">
          Cari produk atau pilih kategori untuk melihat rincian ukuran, berat, keunggulan, dan cara pemakaian sebelum memesan via WhatsApp admin.
        </p>
      </div>

      {/* Search & Category Filter */}
      <div className="bg-white border border-[#F2DCE4] rounded-2xl p-4 sm:p-5 shadow-[0_4px_20px_rgba(107,31,58,0.04)] mb-8 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[#7D495C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama produk..."
              aria-label="Cari produk berdasarkan nama"
              className="w-full pl-10 pr-10 py-2.5 min-h-[44px] text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl text-[#3E0F22] placeholder:text-[#A47A89] focus:outline-none focus:border-[#6B1F3A]"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-md flex items-center justify-center text-[#7D495C] hover:bg-[#FBEFF3]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <p className="text-xs text-[#7D495C] tabular-nums">
            Menampilkan {filteredProducts.length} produk
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter kategori produk"
          className="flex flex-wrap items-center gap-2"
        >
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 min-h-[40px] text-xs sm:text-sm font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#6B1F3A] text-white'
                    : 'bg-[#FBEFF3] text-[#6B1F3A] hover:bg-[#F4DDE6]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white border border-[#F2DCE4] rounded-2xl p-4 animate-pulse"
            >
              <div className="aspect-square bg-[#FBEFF3] rounded-xl mb-4" />
              <div className="h-4 bg-[#FBEFF3] rounded w-1/2 mb-2" />
              <div className="h-5 bg-[#FBEFF3] rounded w-3/4 mb-3" />
              <div className="h-10 bg-[#FBEFF3] rounded-xl" />
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white border border-[#F2DCE4] rounded-2xl p-12 text-center">
          <h2 className="font-display text-2xl font-semibold text-[#3E0F22] mb-2">
            Produk Tidak Ditemukan
          </h2>
          <p className="text-sm text-[#7D495C] mb-6">
            Tidak ada produk yang cocok dengan pencarian atau kategori yang dipilih.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('Semua');
            }}
            className="px-5 py-2.5 min-h-[42px] text-sm font-medium bg-[#6B1F3A] text-white rounded-xl hover:bg-[#3E0F22] transition-colors"
          >
            Tampilkan Semua Produk
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <article
              key={product.id}
              className="bg-white border border-[#F2DCE4] rounded-2xl p-4 shadow-[0_6px_24px_rgba(107,31,58,0.04)] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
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

                <div className="flex items-center gap-2 text-xs text-[#7D495C] mb-1.5">
                  <span>{product.sizeInfo}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">Berat {formatWeight(product.weight)}</span>
                </div>

                <h2 className="text-lg font-semibold text-[#3E0F22] leading-snug mb-1.5">
                  {product.name}
                </h2>

                <p className="text-base font-semibold text-[#6B1F3A] tabular-nums mb-5">
                  {formatPrice(product.price)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to={`/produk/${product.id}`}
                  className="inline-flex items-center justify-center px-3 py-2.5 min-h-[44px] text-xs sm:text-sm font-medium bg-[#FFF9FA] text-[#6B1F3A] border border-[#E7A1B5] rounded-xl hover:bg-[#FBEFF3] transition-colors whitespace-nowrap"
                >
                  Lihat Detail
                </Link>
                <a
                  href={buildProductOrderWhatsAppUrl(
                    product.name,
                    siteSettings.whatsappNumber,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[44px] text-xs sm:text-sm font-medium bg-[#1F8F57] text-white rounded-xl hover:bg-[#187446] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Pesan via WhatsApp</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
