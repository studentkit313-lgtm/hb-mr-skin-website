import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { STORE_DEFAULTS } from '../types/catalog';
import { BrandLogo } from '../components/BrandLogo';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const {
    isAdmin,
    authLoading,
    authError,
    clearAuthError,
    signInWithGoogle,
  } = useCatalog();

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [authLoading, isAdmin, navigate]);

  async function handleGoogleSubmit() {
    clearAuthError();
    setSubmitting(true);
    try {
      const ok = await signInWithGoogle();
      if (ok) {
        navigate('/admin', { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FFF9FA] flex flex-col justify-between px-4 py-8 sm:py-12">
      <div className="max-w-md w-full mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#7D495C] hover:text-[#6B1F3A] transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Website {STORE_DEFAULTS.brandName}</span>
        </Link>

        <div className="bg-white border border-[#F2DCE4] rounded-2xl p-6 sm:p-8 shadow-[0_8px_30px_rgba(107,31,58,0.06)]">
          <div className="mb-6 space-y-3">
            <div className="pb-3 border-b border-[#FBEFF3]">
              <BrandLogo variant="login" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#6B1F3A] mb-1">
                Akses Pemilik Usaha
              </p>
              <h1 className="font-display text-3xl font-semibold text-[#3E0F22] tracking-tight">
                Login Admin
              </h1>
              <p className="text-sm text-[#7D495C] mt-1">
                Masuk dengan akun Google admin untuk mengelola katalog produk, testimoni, logo, dan kontak website.
              </p>
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-[#FDF1F4] border border-[#E7A1B5] text-xs sm:text-sm text-[#6B1F3A] leading-relaxed"
            >
              {authError}
            </div>
          )}

          <button
            type="button"
            disabled={submitting || authLoading}
            onClick={handleGoogleSubmit}
            className="w-full py-3.5 px-4 min-h-[48px] text-sm font-semibold bg-[#6B1F3A] text-white rounded-xl hover:bg-[#3E0F22] disabled:opacity-60 transition-colors flex items-center justify-center gap-2.5 shadow-sm"
          >
            <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
            </span>
            <span>
              {submitting ? 'Menghubungkan Google...' : 'Masuk dengan Google'}
            </span>
          </button>

          <p className="text-xs text-[#7D495C] leading-relaxed text-center mt-4">
            Hanya akun Google admin yang terdaftar yang dapat membuka Panel Admin.
          </p>
        </div>
      </div>

      <p className="text-center text-xs text-[#7D495C] mt-8">
        © {new Date().getFullYear()} {STORE_DEFAULTS.brandName} · Halaman khusus admin
      </p>
    </div>
  );
}
