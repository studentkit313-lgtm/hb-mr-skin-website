import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, MessageCircle, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { buildWhatsAppUrl } from '../utils/formatters';
import { BrandLogo } from './BrandLogo';

const NAV_ITEMS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/katalog', label: 'Katalog Produk', end: false },
  { to: '/cara-pesan', label: 'Cara Pesan', end: false },
  { to: '/kontak', label: 'Kontak', end: false },
];

export function Navbar() {
  const { siteSettings } = useCatalog();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FFF9FA]/95 backdrop-blur-sm border-b border-[#F2DCE4]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Logo */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6B1F3A]"
        >
          <BrandLogo variant="navbar" />
        </Link>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#7D495C]"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                  isActive
                    ? 'text-[#6B1F3A] border-[#6B1F3A] font-semibold'
                    : 'border-transparent hover:text-[#6B1F3A] hover:border-[#E7A1B5]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Green WhatsApp CTA + Mobile Hamburger */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={buildWhatsAppUrl(siteSettings.whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-xs sm:text-sm font-medium bg-[#1F8F57] text-white rounded-lg hover:bg-[#187446] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F8F57]"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>Chat WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#F2DCE4] bg-white text-[#6B1F3A] hover:bg-[#FBEFF3] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Hamburger Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#F2DCE4] bg-[#FFF9FA] px-4 py-4">
          <nav aria-label="Menu seluler" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-3 min-h-[44px] flex items-center rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#FBEFF3] text-[#6B1F3A] font-semibold'
                      : 'text-[#7D495C] hover:bg-white hover:text-[#6B1F3A]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
