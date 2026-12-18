import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, User } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { STORE_DEFAULTS } from '../types/catalog';
import { BrandLogo } from '../components/BrandLogo';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const {
    isAdmin,
    authLoading,
    authConfigured,
    authError,
    clearAuthError,
    setupAdmin,
    loginAdmin,
  } = useCatalog();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isFirstRunSetup = authConfigured === false;

  useEffect(() => {
    if (!authLoading && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [authLoading, isAdmin, navigate]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLocalError(null);
    clearAuthError();

    if (isFirstRunSetup) {
      if (password.length < 6) {
        setLocalError('Kata sandi minimal 6 karakter.');
        return;
      }
      if (password !== confirmPassword) {
        setLocalError('Konfirmasi kata sandi tidak cocok.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const ok = isFirstRunSetup
        ? await setupAdmin(username, password)
        : await loginAdmin(username, password);
      if (ok) {
        navigate('/admin', { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  }

  const displayError = localError || authError;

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
                {isFirstRunSetup ? 'Buat Akun Admin' : 'Login Admin'}
              </h1>
              <p className="text-sm text-[#7D495C] mt-1">
                {isFirstRunSetup
                  ? 'Tentukan username dan kata sandi admin pertama Anda. Keduanya bisa diganti kapan saja di Panel Admin.'
                  : 'Masukkan username dan kata sandi untuk mengelola katalog produk, testimoni, logo, dan kontak website.'}
              </p>
            </div>
          </div>

          {authLoading ? (
            <div className="py-10 text-center text-sm text-[#7D495C]">
              Memuat halaman login...
            </div>
          ) : (
            <>
              {displayError && (
                <div
                  role="alert"
                  className="mb-5 p-3.5 rounded-xl bg-[#FDF1F4] border border-[#E7A1B5] text-xs sm:text-sm text-[#6B1F3A] leading-relaxed"
                >
                  {displayError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-username"
                    className="block text-xs font-medium text-[#3E0F22] mb-1.5"
                  >
                    Username
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#A47A89] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-username"
                      type="text"
                      required
                      minLength={3}
                      maxLength={60}
                      autoComplete="username"
                      value={username}
                      onChange={(e) => {
                        setLocalError(null);
                        clearAuthError();
                        setUsername(e.target.value);
                      }}
                      placeholder={isFirstRunSetup ? 'Contoh: admin atau email Anda' : 'Masukkan username'}
                      className="w-full pl-10 pr-4 py-2.5 min-h-[46px] text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl text-[#3E0F22] placeholder:text-[#B995A3] focus:outline-none focus:border-[#6B1F3A]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-medium text-[#3E0F22] mb-1.5"
                  >
                    Kata Sandi{isFirstRunSetup ? ' (min. 6 karakter)' : ''}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#A47A89] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={isFirstRunSetup ? 6 : 1}
                      maxLength={128}
                      autoComplete={isFirstRunSetup ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => {
                        setLocalError(null);
                        clearAuthError();
                        setPassword(e.target.value);
                      }}
                      placeholder="Masukkan kata sandi"
                      className="w-full pl-10 pr-11 py-2.5 min-h-[46px] text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl text-[#3E0F22] placeholder:text-[#B995A3] focus:outline-none focus:border-[#6B1F3A]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-[#7D495C] hover:bg-[#FBEFF3]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {isFirstRunSetup && (
                  <div>
                    <label
                      htmlFor="admin-password-confirm"
                      className="block text-xs font-medium text-[#3E0F22] mb-1.5"
                    >
                      Konfirmasi Kata Sandi
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#A47A89] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="admin-password-confirm"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        maxLength={128}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => {
                          setLocalError(null);
                          clearAuthError();
                          setConfirmPassword(e.target.value);
                        }}
                        placeholder="Ulangi kata sandi"
                        className="w-full pl-10 pr-4 py-2.5 min-h-[46px] text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl text-[#3E0F22] placeholder:text-[#B995A3] focus:outline-none focus:border-[#6B1F3A]"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 min-h-[48px] text-sm font-semibold bg-[#6B1F3A] text-white rounded-xl hover:bg-[#3E0F22] disabled:opacity-60 transition-colors"
                >
                  {submitting
                    ? 'Memproses...'
                    : isFirstRunSetup
                      ? 'Simpan & Masuk'
                      : 'Masuk'}
                </button>
              </form>

              {isFirstRunSetup && (
                <p className="text-xs text-[#7D495C] leading-relaxed text-center mt-4">
                  Formulir ini hanya muncul sekali untuk membuat akun pemilik pertama.
                </p>
              )}
            </>
          )}
        </div>
      </div>

      <p className="text-center text-xs text-[#7D495C] mt-8">
        © {new Date().getFullYear()} {STORE_DEFAULTS.brandName} · Halaman khusus admin
      </p>
    </div>
  );
}
