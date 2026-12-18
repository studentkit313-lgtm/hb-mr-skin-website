import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, HelpCircle, Lock, Mail } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { ADMIN_EMAIL, STORE_DEFAULTS } from '../types/catalog';
import { BrandLogo } from '../components/BrandLogo';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const {
    isAdmin,
    needsVerification,
    authLoading,
    authError,
    clearAuthError,
    signInWithEmail,
    signInWithGoogle,
    resendAdminVerification,
    sendAdminResetEmail,
    signOutAdmin,
  } = useCatalog();

  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [showSetupGuide, setShowSetupGuide] = useState(false);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [authLoading, isAdmin, navigate]);

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setInfoMessage(null);
    setSubmitting(true);
    try {
      const ok = await signInWithEmail(email, password);
      if (ok) {
        navigate('/admin', { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSubmit() {
    clearAuthError();
    setInfoMessage(null);
    setGoogleSubmitting(true);
    try {
      const ok = await signInWithGoogle();
      if (ok) {
        navigate('/admin', { replace: true });
      }
    } finally {
      setGoogleSubmitting(false);
    }
  }

  async function handleResetPassword() {
    clearAuthError();
    setInfoMessage(null);
    const target = email.trim() || ADMIN_EMAIL;
    try {
      await sendAdminResetEmail(target);
      setInfoMessage(`Tautan atur ulang kata sandi telah dikirim ke ${target}.`);
    } catch (err) {
      setInfoMessage(
        err instanceof Error ? err.message : 'Gagal mengirim email atur ulang kata sandi.',
      );
    }
  }

  async function handleResendVerification() {
    try {
      await resendAdminVerification();
      setInfoMessage(
        'Email verifikasi telah dikirim ke kotak masuk Anda. Setelah klik tautan verifikasi, silakan muat ulang halaman dan masuk kembali.',
      );
    } catch {
      setInfoMessage('Gagal mengirim ulang email verifikasi. Coba beberapa saat lagi.');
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
                Masuk untuk mengelola katalog produk, testimoni, logo, dan kontak website.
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

          {infoMessage && (
            <div
              role="status"
              className="mb-5 p-3.5 rounded-xl bg-[#FBEFF3] border border-[#E7A1B5] text-xs sm:text-sm text-[#3E0F22] leading-relaxed"
            >
              {infoMessage}
            </div>
          )}

          {needsVerification && (
            <div className="mb-5 p-4 rounded-xl bg-[#FFF9FA] border border-[#F2DCE4] space-y-3">
              <p className="text-xs sm:text-sm text-[#3E0F22]">
                Email admin belum terverifikasi. Klik tombol di bawah untuk mengirim tautan verifikasi ke <strong>{ADMIN_EMAIL}</strong>.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleResendVerification}
                  className="px-3.5 py-2 min-h-[40px] text-xs font-medium bg-[#6B1F3A] text-white rounded-lg hover:bg-[#3E0F22]"
                >
                  Kirim Email Verifikasi
                </button>
                <button
                  type="button"
                  onClick={signOutAdmin}
                  className="px-3.5 py-2 min-h-[40px] text-xs font-medium bg-white border border-[#F2DCE4] text-[#7D495C] rounded-lg hover:text-[#3E0F22]"
                >
                  Keluar
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-medium text-[#3E0F22] mb-1.5"
              >
                Email Admin
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#A47A89] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    clearAuthError();
                    setEmail(e.target.value);
                  }}
                  placeholder={ADMIN_EMAIL}
                  className="w-full pl-10 pr-4 py-2.5 min-h-[46px] text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl text-[#3E0F22] placeholder:text-[#B995A3] focus:outline-none focus:border-[#6B1F3A]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-medium text-[#3E0F22]"
                >
                  Kata Sandi
                </label>
                <button
                  type="button"
                  onClick={handleResetPassword}
                  className="text-xs font-medium text-[#6B1F3A] hover:underline"
                >
                  Lupa kata sandi?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#A47A89] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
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

            <button
              type="submit"
              disabled={submitting || googleSubmitting}
              className="w-full py-3 min-h-[46px] text-sm font-semibold bg-[#6B1F3A] text-white rounded-xl hover:bg-[#3E0F22] disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Memproses...' : 'Masuk dengan Email & Kata Sandi'}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#F2DCE4]" />
            <span className="text-xs text-[#7D495C]">atau</span>
            <div className="h-px flex-1 bg-[#F2DCE4]" />
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={submitting || googleSubmitting}
              onClick={handleGoogleSubmit}
              className="w-full py-3 px-4 min-h-[46px] text-sm font-semibold bg-[#FFF9FA] border border-[#E7A1B5] text-[#3E0F22] rounded-xl hover:bg-[#FBEFF3] disabled:opacity-60 transition-colors flex items-center justify-center gap-2.5"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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
              <span>
                {googleSubmitting ? 'Menghubungkan Google...' : 'Masuk dengan Akun Google Admin'}
              </span>
            </button>
            <p className="text-xs text-[#7D495C] leading-relaxed text-center">
              Belum bisa login pakai kata sandi? Masuk terlebih dahulu menggunakan akun Google admin, lalu pasang atau ubah email &amp; kata sandi di Panel Admin.
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-[#FBEFF3]">
            <button
              type="button"
              onClick={() => setShowSetupGuide((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B1F3A] hover:underline"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Cara mengaktifkan login Email &amp; Kata Sandi</span>
            </button>

            {showSetupGuide && (
              <div className="mt-3 p-4 rounded-xl bg-[#FBEFF3] border border-[#F2DCE4] text-xs text-[#3E0F22] space-y-2 leading-relaxed">
                <p className="font-semibold text-[#6B1F3A]">
                  Email Admin Awal: {ADMIN_EMAIL}
                </p>
                <p>
                  1. Buka <strong>Firebase Console</strong> &rarr; pilih proyek <strong>gen-lang-client-0104249013</strong> &rarr; masuk ke <strong>Authentication &rarr; Sign-in method</strong>, lalu aktifkan penyedia <strong>Email/Password</strong>.
                </p>
                <p>
                  2. Masuk dulu di halaman ini menggunakan tombol <strong>Masuk dengan Akun Google Admin</strong> di atas (dengan email <strong>{ADMIN_EMAIL}</strong>).
                </p>
                <p>
                  3. Di dalam <strong>Panel Admin &rarr; Akun Admin</strong>, pasang kata sandi yang Anda inginkan (minimal 6 karakter). Anda juga bisa mengganti email dan kata sandi kapan saja dari menu tersebut.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-[#7D495C] mt-8">
        © {new Date().getFullYear()} {STORE_DEFAULTS.brandName} · Halaman khusus admin
      </p>
    </div>
  );
}
