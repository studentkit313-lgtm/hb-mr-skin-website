import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  Edit3,
  ExternalLink,
  ImagePlus,
  KeyRound,
  LogOut,
  MessageSquareQuote,
  Package,
  Plus,
  Settings,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import {
  Product,
  ProductFormInput,
  SiteSettings,
  STORE_DEFAULTS,
  Testimonial,
  TestimonialFormInput,
} from '../types/catalog';
import {
  compressImageFileToDataUrl,
  formatPrice,
  formatWeight,
} from '../utils/formatters';
import { SafeImage } from '../components/SafeImage';

type AdminTab = 'products' | 'testimonials' | 'settings';

const PRESET_IMAGES = [
  {
    label: 'HB Lotion Malam (Cermin)',
    url: '/assets/aistudio/Gambar_WhatsApp_2024-08-30_pukul_21.50.54_b926e274_0a4392c2.jpg',
  },
  {
    label: 'HB Lotion Malam (Handuk)',
    url: '/assets/aistudio/Gambar_WhatsApp_2024-08-30_pukul_21.50.53_65361524_acc088b4.jpg',
  },
  {
    label: 'HB Lotion Siang (Cermin)',
    url: '/assets/aistudio/Gambar_WhatsApp_2024-08-30_pukul_21.50.53_1e8a20f4_4e4f39ca.jpg',
  },
  {
    label: 'HB Lotion Siang (Handuk)',
    url: '/assets/aistudio/Gambar_WhatsApp_2024-08-30_pukul_21.50.54_e6da08e6_f39f05b6.jpg',
  },
  {
    label: 'Paket Lengkap / Toner / Sabun',
    url: '/assets/aistudio/hbku_c8e4c9c6.png',
  },
];

const EMPTY_PRODUCT_FORM: ProductFormInput = {
  name: '',
  category: 'Body Lotion',
  price: 0,
  weight: '-',
  sizeInfo: '100 ml',
  benefits: '-',
  usage: '-',
  imageUrl: PRESET_IMAGES[0].url,
  isFeatured: false,
  isActive: true,
};

const EMPTY_TESTIMONIAL_FORM: TestimonialFormInput = {
  customerName: '',
  city: 'Palangkaraya',
  content: '',
  isVisible: true,
  isExample: false,
};

export function AdminPanelPage() {
  const navigate = useNavigate();
  const {
    allProducts,
    allTestimonials,
    siteSettings,
    authLoading,
    isAdmin,
    hasPasswordProvider,
    user,
    signOutAdmin,
    changeAdminPassword,
    changeAdminEmail,
    saveProduct,
    deleteProduct,
    saveTestimonial,
    deleteTestimonial,
    saveSiteSettings,
  } = useCatalog();

  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  // Product Modal State
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productForm, setProductForm] = useState<ProductFormInput>(EMPTY_PRODUCT_FORM);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingProductImg, setUploadingProductImg] = useState(false);

  // Testimonial Modal State
  const [testimonialModalOpen, setTestimonialModalOpen] = useState(false);
  const [editingTestimonialId, setEditingTestimonialId] = useState<string | null>(null);
  const [testimonialForm, setTestimonialForm] =
    useState<TestimonialFormInput>(EMPTY_TESTIMONIAL_FORM);
  const [savingTestimonial, setSavingTestimonial] = useState(false);

  // Site Settings State
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(siteSettings);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  // Delete Confirmation Modal
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'product' | 'testimonial';
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Admin Account (Email & Password) Modal
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [accountModalTab, setAccountModalTab] = useState<'password' | 'email'>('password');
  const [currentPasswordForAuth, setCurrentPasswordForAuth] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [savingAccount, setSavingAccount] = useState(false);
  const [accountModalMessage, setAccountModalMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    setSettingsForm(siteSettings);
  }, [siteSettings]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#FFF9FA] flex items-center justify-center p-6">
        <p className="text-sm text-[#7D495C]">Memeriksa sesi admin...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/admin-login" replace />;
  }

  function formatAdminError(err: unknown, fallback: string): string {
    const raw = err instanceof Error ? err.message : '';
    if (raw.startsWith('{')) {
      return `${fallback} Pastikan sesi admin Anda masih aktif dan terverifikasi.`;
    }
    return raw || fallback;
  }

  function openAddProduct() {
    setFeedback(null);
    setEditingProductId(null);
    setProductForm(EMPTY_PRODUCT_FORM);
    setProductModalOpen(true);
  }

  function openEditProduct(product: Product) {
    setFeedback(null);
    setEditingProductId(product.id);
    setProductForm({
      name: product.name,
      category: product.category,
      price: product.price,
      weight: product.weight,
      sizeInfo: product.sizeInfo,
      benefits: product.benefits,
      usage: product.usage,
      imageUrl: product.imageUrl,
      isFeatured: product.isFeatured,
      isActive: product.isActive,
    });
    setProductModalOpen(true);
  }

  async function handleProductImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingProductImg(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 820, 420000, 5 * 1024 * 1024);
      setProductForm((prev) => ({ ...prev, imageUrl: dataUrl }));
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal mengunggah foto produk.',
      });
    } finally {
      setUploadingProductImg(false);
      e.target.value = '';
    }
  }

  async function handleProductSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSavingProduct(true);
    setFeedback(null);
    try {
      await saveProduct(productForm, editingProductId || undefined);
      setProductModalOpen(false);
      setFeedback({
        type: 'success',
        text: editingProductId
          ? 'Perubahan produk berhasil disimpan dan langsung tampil di website.'
          : 'Produk baru berhasil ditambahkan ke katalog.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: formatAdminError(err, 'Gagal menyimpan produk.'),
      });
    } finally {
      setSavingProduct(false);
    }
  }

  function openAddTestimonial() {
    setFeedback(null);
    setEditingTestimonialId(null);
    setTestimonialForm(EMPTY_TESTIMONIAL_FORM);
    setTestimonialModalOpen(true);
  }

  function openEditTestimonial(item: Testimonial) {
    setFeedback(null);
    setEditingTestimonialId(item.id);
    setTestimonialForm({
      customerName: item.customerName,
      city: item.city,
      content: item.content,
      isVisible: item.isVisible,
      isExample: item.isExample,
    });
    setTestimonialModalOpen(true);
  }

  async function handleTestimonialSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSavingTestimonial(true);
    setFeedback(null);
    try {
      await saveTestimonial(testimonialForm, editingTestimonialId || undefined);
      setTestimonialModalOpen(false);
      setFeedback({
        type: 'success',
        text: editingTestimonialId
          ? 'Testimoni berhasil diperbarui.'
          : 'Testimoni baru berhasil ditambahkan.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: formatAdminError(err, 'Gagal menyimpan testimoni.'),
      });
    } finally {
      setSavingTestimonial(false);
    }
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setFeedback(null);
    try {
      // PNG/JPG maksimal 2 MB, dikecilkan agar proporsional di navbar dan muat di database
      const dataUrl = await compressImageFileToDataUrl(
        file,
        420,
        350000,
        2 * 1024 * 1024,
        true,
      );
      setSettingsForm((prev) => ({ ...prev, logoUrl: dataUrl }));
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memproses file logo.',
      });
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  }

  function handleRemoveLogo() {
    setSettingsForm((prev) => ({ ...prev, logoUrl: '' }));
  }

  async function handleSettingsSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setFeedback(null);
    try {
      await saveSiteSettings(settingsForm);
      setFeedback({
        type: 'success',
        text: 'Pengaturan situs (logo, WhatsApp, dan media sosial) berhasil disimpan.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: formatAdminError(err, 'Gagal menyimpan pengaturan situs.'),
      });
    } finally {
      setSavingSettings(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setFeedback(null);
    try {
      if (deleteTarget.type === 'product') {
        await deleteProduct(deleteTarget.id);
        setFeedback({ type: 'success', text: `Produk "${deleteTarget.label}" telah dihapus.` });
      } else {
        await deleteTestimonial(deleteTarget.id);
        setFeedback({
          type: 'success',
          text: `Testimoni "${deleteTarget.label}" telah dihapus.`,
        });
      }
      setDeleteTarget(null);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: formatAdminError(err, 'Gagal menghapus data.'),
      });
    } finally {
      setDeleting(false);
    }
  }

  async function handleLogout() {
    await signOutAdmin();
    navigate('/admin-login', { replace: true });
  }

  function openAccountModal(tab: 'password' | 'email' = 'password') {
    setAccountModalTab(tab);
    setAccountModalMessage(null);
    setCurrentPasswordForAuth('');
    setNewPassword('');
    setConfirmPassword('');
    setNewAdminEmail('');
    setAccountModalOpen(true);
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAccountModalMessage(null);
    if (newPassword.length < 6) {
      setAccountModalMessage({
        type: 'error',
        text: 'Kata sandi baru minimal harus 6 karakter.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setAccountModalMessage({
        type: 'error',
        text: 'Konfirmasi kata sandi tidak cocok.',
      });
      return;
    }
    setSavingAccount(true);
    try {
      await changeAdminPassword(newPassword, currentPasswordForAuth || undefined);
      setAccountModalOpen(false);
      setCurrentPasswordForAuth('');
      setNewPassword('');
      setConfirmPassword('');
      setFeedback({
        type: 'success',
        text: hasPasswordProvider
          ? 'Kata sandi admin berhasil diperbarui.'
          : 'Kata sandi admin berhasil dipasang! Mulai sekarang Anda bisa masuk menggunakan Email & Kata Sandi.',
      });
    } catch (err) {
      setAccountModalMessage({
        type: 'error',
        text: formatAdminError(err, 'Gagal menyimpan kata sandi admin.'),
      });
    } finally {
      setSavingAccount(false);
    }
  }

  async function handleEmailChangeSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAccountModalMessage(null);
    setSavingAccount(true);
    try {
      await changeAdminEmail(newAdminEmail, currentPasswordForAuth || undefined);
      const sentTo = newAdminEmail.trim().toLowerCase();
      setAccountModalOpen(false);
      setCurrentPasswordForAuth('');
      setNewAdminEmail('');
      setFeedback({
        type: 'success',
        text: `Tautan verifikasi perubahan email telah dikirim ke ${sentTo}. Buka tautan tersebut di kotak masuk email baru Anda untuk mengaktifkan email baru.`,
      });
    } catch (err) {
      setAccountModalMessage({
        type: 'error',
        text: formatAdminError(err, 'Gagal memproses perubahan email admin.'),
      });
    } finally {
      setSavingAccount(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FFF9FA] text-[#3E0F22]">
      {/* Admin Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#F2DCE4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#6B1F3A]">Panel Admin</p>
            <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#3E0F22] leading-tight">
              {STORE_DEFAULTS.brandName}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] text-xs font-medium bg-[#FFF9FA] border border-[#F2DCE4] text-[#6B1F3A] rounded-xl hover:bg-[#FBEFF3] transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Lihat Website</span>
            </Link>
            <button
              type="button"
              onClick={() => openAccountModal('password')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] text-xs font-medium bg-[#FFF9FA] border border-[#F2DCE4] text-[#3E0F22] rounded-xl hover:bg-[#FBEFF3] transition-colors whitespace-nowrap"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#C9A36B]" />
              <span>Akun Admin</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] text-xs font-medium bg-[#3E0F22] text-white rounded-xl hover:bg-[#6B1F3A] transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {/* Menu Tabs */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 overflow-x-auto border-t border-[#FBEFF3] py-2">
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`inline-flex items-center gap-2 px-4 py-2 min-h-[42px] text-xs sm:text-sm font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'products'
                ? 'bg-[#6B1F3A] text-white'
                : 'text-[#7D495C] hover:bg-[#FBEFF3] hover:text-[#6B1F3A]'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Kelola Produk ({allProducts.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('testimonials')}
            className={`inline-flex items-center gap-2 px-4 py-2 min-h-[42px] text-xs sm:text-sm font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'testimonials'
                ? 'bg-[#6B1F3A] text-white'
                : 'text-[#7D495C] hover:bg-[#FBEFF3] hover:text-[#6B1F3A]'
            }`}
          >
            <MessageSquareQuote className="w-4 h-4" />
            <span>Kelola Testimoni ({allTestimonials.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`inline-flex items-center gap-2 px-4 py-2 min-h-[42px] text-xs sm:text-sm font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'settings'
                ? 'bg-[#6B1F3A] text-white'
                : 'text-[#7D495C] hover:bg-[#FBEFF3] hover:text-[#6B1F3A]'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Pengaturan Situs</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <p className="text-xs text-[#7D495C] mb-4">
          Masuk sebagai: <span className="font-semibold text-[#3E0F22]">{user?.email}</span>
        </p>

        {feedback && (
          <div
            role="status"
            className={`mb-6 p-4 rounded-xl border flex items-center justify-between gap-4 text-sm ${
              feedback.type === 'success'
                ? 'bg-[#FBEFF3] border-[#E7A1B5] text-[#3E0F22]'
                : 'bg-[#FDF1F4] border-[#D9829B] text-[#6B1F3A]'
            }`}
          >
            <span>{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Tutup pesan"
              className="p-1.5 rounded-lg hover:bg-black/5 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* TAB 1: KELOLA PRODUK */}
        {activeTab === 'products' && (
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3E0F22]">
                  Daftar Produk Skincare
                </h2>
                <p className="text-sm text-[#7D495C]">
                  Ubah harga, lengkapi berat/rincian, atau kelola produk yang tampil di website.
                </p>
              </div>
              <button
                type="button"
                onClick={openAddProduct}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] text-sm font-semibold bg-[#6B1F3A] text-white rounded-xl hover:bg-[#3E0F22] transition-colors whitespace-nowrap self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Produk</span>
              </button>
            </div>

            {allProducts.length === 0 ? (
              <div className="bg-white border border-[#F2DCE4] rounded-2xl p-10 text-center">
                <p className="text-sm text-[#7D495C] mb-4">Belum ada produk tersimpan.</p>
                <button
                  type="button"
                  onClick={openAddProduct}
                  className="px-5 py-2.5 min-h-[44px] text-sm font-medium bg-[#6B1F3A] text-white rounded-xl"
                >
                  Tambah Produk Pertama
                </button>
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden md:block bg-white border border-[#F2DCE4] rounded-2xl overflow-hidden shadow-[0_6px_24px_rgba(107,31,58,0.04)]">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#FBEFF3] border-b border-[#F2DCE4] text-xs font-semibold text-[#6B1F3A]">
                          <th className="py-3.5 px-4">Foto</th>
                          <th className="py-3.5 px-4">Nama</th>
                          <th className="py-3.5 px-4">Kategori</th>
                          <th className="py-3.5 px-4">Harga</th>
                          <th className="py-3.5 px-4">Berat</th>
                          <th className="py-3.5 px-4">Status</th>
                          <th className="py-3.5 px-4 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#FBEFF3] text-sm">
                        {allProducts.map((product) => (
                          <tr key={product.id} className="hover:bg-[#FFF9FA]">
                            <td className="py-3 px-4">
                              <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#FFF9FA] border border-[#F2DCE4]">
                                <SafeImage
                                  src={product.imageUrl}
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            </td>
                            <td className="py-3 px-4 font-semibold text-[#3E0F22]">
                              <div>{product.name}</div>
                              <div className="text-xs font-normal text-[#7D495C]">
                                {product.sizeInfo}
                                {product.isFeatured ? ' · Unggulan' : ''}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-[#7D495C]">{product.category}</td>
                            <td className="py-3 px-4 font-semibold text-[#6B1F3A] tabular-nums whitespace-nowrap">
                              {formatPrice(product.price)}
                            </td>
                            <td className="py-3 px-4 text-[#7D495C] tabular-nums whitespace-nowrap">
                              {formatWeight(product.weight)}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span
                                className={`text-xs font-semibold ${
                                  product.isActive ? 'text-[#1F8F57]' : 'text-[#9F3051]'
                                }`}
                              >
                                {product.isActive ? 'Aktif' : 'Nonaktif'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => openEditProduct(product)}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-medium bg-[#FFF9FA] border border-[#E7A1B5] text-[#6B1F3A] rounded-lg hover:bg-[#FBEFF3]"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDeleteTarget({
                                      type: 'product',
                                      id: product.id,
                                      label: product.name,
                                    })
                                  }
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-medium bg-[#FDF1F4] border border-[#E7A1B5] text-[#8A1C3E] rounded-lg hover:bg-[#F9DCE5]"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Hapus</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Mobile Product Cards */}
                <div className="md:hidden space-y-3">
                  {allProducts.map((product) => (
                    <article
                      key={product.id}
                      className="bg-white border border-[#F2DCE4] rounded-2xl p-4 space-y-3 shadow-[0_4px_16px_rgba(107,31,58,0.04)]"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#FFF9FA] border border-[#F2DCE4] shrink-0">
                          <SafeImage
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-[#7D495C] truncate">
                              {product.category} · {formatWeight(product.weight)}
                            </span>
                            <span
                              className={`text-xs font-semibold shrink-0 ${
                                product.isActive ? 'text-[#1F8F57]' : 'text-[#9F3051]'
                              }`}
                            >
                              {product.isActive ? 'Aktif' : 'Nonaktif'}
                            </span>
                          </div>
                          <h3 className="text-base font-semibold text-[#3E0F22] mt-0.5">
                            {product.name}
                          </h3>
                          <p className="text-sm font-semibold text-[#6B1F3A] tabular-nums mt-0.5">
                            {formatPrice(product.price)}
                            {product.isFeatured ? ' · Unggulan' : ''}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#FBEFF3]">
                        <button
                          type="button"
                          onClick={() => openEditProduct(product)}
                          className="inline-flex items-center justify-center gap-1.5 py-2.5 min-h-[44px] text-xs font-semibold bg-[#FFF9FA] border border-[#E7A1B5] text-[#6B1F3A] rounded-xl"
                        >
                          <Edit3 className="w-4 h-4" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({
                              type: 'product',
                              id: product.id,
                              label: product.name,
                            })
                          }
                          className="inline-flex items-center justify-center gap-1.5 py-2.5 min-h-[44px] text-xs font-semibold bg-[#FDF1F4] border border-[#E7A1B5] text-[#8A1C3E] rounded-xl"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </section>
        )}

        {/* TAB 2: KELOLA TESTIMONI */}
        {activeTab === 'testimonials' && (
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3E0F22]">
                  Daftar Testimoni Customer
                </h2>
                <p className="text-sm text-[#7D495C]">
                  Ganti data contoh dengan testimoni asli pelanggan Anda dan atur apakah ditampilkan di Beranda.
                </p>
              </div>
              <button
                type="button"
                onClick={openAddTestimonial}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] text-sm font-semibold bg-[#6B1F3A] text-white rounded-xl hover:bg-[#3E0F22] transition-colors whitespace-nowrap self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Testimoni</span>
              </button>
            </div>

            {allTestimonials.length === 0 ? (
              <div className="bg-white border border-[#F2DCE4] rounded-2xl p-10 text-center">
                <p className="text-sm text-[#7D495C] mb-4">Belum ada testimoni tersimpan.</p>
                <button
                  type="button"
                  onClick={openAddTestimonial}
                  className="px-5 py-2.5 min-h-[44px] text-sm font-medium bg-[#6B1F3A] text-white rounded-xl"
                >
                  Tambah Testimoni Pertama
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {allTestimonials.map((item) => (
                  <article
                    key={item.id}
                    className="bg-white border border-[#F2DCE4] rounded-2xl p-5 shadow-[0_4px_16px_rgba(107,31,58,0.04)] flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#3E0F22]">
                            {item.customerName}
                          </p>
                          <p className="text-xs text-[#7D495C]">
                            {item.city}
                            {item.isExample ? ' · Data Contoh' : ''}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-semibold shrink-0 ${
                            item.isVisible ? 'text-[#1F8F57]' : 'text-[#9F3051]'
                          }`}
                        >
                          {item.isVisible ? 'Tampil' : 'Disembunyikan'}
                        </span>
                      </div>

                      <p className="text-sm text-[#7D495C] leading-relaxed">
                        &ldquo;{item.content}&rdquo;
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-[#FBEFF3]">
                      <button
                        type="button"
                        onClick={() => openEditTestimonial(item)}
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 min-h-[44px] text-xs font-semibold bg-[#FFF9FA] border border-[#E7A1B5] text-[#6B1F3A] rounded-xl hover:bg-[#FBEFF3]"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({
                            type: 'testimonial',
                            id: item.id,
                            label: item.customerName,
                          })
                        }
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 min-h-[44px] text-xs font-semibold bg-[#FDF1F4] border border-[#E7A1B5] text-[#8A1C3E] rounded-xl hover:bg-[#F9DCE5]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 3: PENGATURAN SITUS */}
        {activeTab === 'settings' && (
          <section className="max-w-2xl space-y-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#3E0F22]">
                Pengaturan Situs
              </h2>
              <p className="text-sm text-[#7D495C]">
                Atur logo brand, nomor WhatsApp tujuan pemesanan, serta tautan TikTok dan Instagram.
              </p>
            </div>

            <form
              onSubmit={handleSettingsSubmit}
              className="bg-white border border-[#F2DCE4] rounded-2xl p-5 sm:p-7 shadow-[0_6px_24px_rgba(107,31,58,0.04)] space-y-6"
            >
              {/* Upload / Ganti / Hapus Logo */}
              <div className="bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl p-4 sm:p-5 space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#3E0F22]">Logo Website</h3>
                  <p className="text-xs text-[#7D495C] mt-0.5">
                    Format PNG atau JPG, maksimal 2 MB. Logo akan disesuaikan ukurannya secara otomatis untuk navbar, login admin, dan footer.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="min-w-[160px] min-h-[72px] px-4 py-3 rounded-xl bg-white border border-[#F2DCE4] flex items-center justify-center">
                    {settingsForm.logoUrl ? (
                      <img
                        src={settingsForm.logoUrl}
                        alt="Pratinjau logo HB MR Skin"
                        className="h-12 max-w-[160px] w-auto object-contain"
                      />
                    ) : (
                      <span className="font-display text-2xl font-semibold text-[#6B1F3A]">
                        {STORE_DEFAULTS.brandName}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold bg-[#6B1F3A] text-white rounded-xl cursor-pointer hover:bg-[#3E0F22] transition-colors">
                      <ImagePlus className="w-4 h-4" />
                      <span>
                        {uploadingLogo
                          ? 'Memproses logo...'
                          : settingsForm.logoUrl
                            ? 'Ganti Logo'
                            : 'Unggah Logo'}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg"
                        onChange={handleLogoUpload}
                        className="sr-only"
                      />
                    </label>

                    {settingsForm.logoUrl && (
                      <button
                        type="button"
                        onClick={handleRemoveLogo}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] text-xs font-semibold bg-white border border-[#E7A1B5] text-[#8A1C3E] rounded-xl hover:bg-[#FDF1F4]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus Logo</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="setting-wa"
                  className="block text-xs font-medium text-[#3E0F22] mb-1.5"
                >
                  Nomor WhatsApp Admin (diawali 62, tanpa tanda +)
                </label>
                <input
                  id="setting-wa"
                  type="text"
                  required
                  value={settingsForm.whatsappNumber}
                  onChange={(e) =>
                    setSettingsForm((prev) => ({
                      ...prev,
                      whatsappNumber: e.target.value,
                    }))
                  }
                  placeholder="6285646838569"
                  className="w-full px-3.5 py-2.5 min-h-[46px] text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl tabular-nums focus:outline-none focus:border-[#6B1F3A]"
                />
                <p className="text-xs text-[#7D495C] mt-1">
                  Contoh: 6285646838569 (otomatis terhubung ke seluruh tombol Chat &amp; Pesan via WhatsApp).
                </p>
              </div>

              <div>
                <label
                  htmlFor="setting-tiktok"
                  className="block text-xs font-medium text-[#3E0F22] mb-1.5"
                >
                  Link TikTok Resmi
                </label>
                <input
                  id="setting-tiktok"
                  type="url"
                  value={settingsForm.tiktokUrl}
                  onChange={(e) =>
                    setSettingsForm((prev) => ({ ...prev, tiktokUrl: e.target.value }))
                  }
                  placeholder="https://www.tiktok.com/@mirra.feb"
                  className="w-full px-3.5 py-2.5 min-h-[46px] text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl focus:outline-none focus:border-[#6B1F3A]"
                />
              </div>

              <div>
                <label
                  htmlFor="setting-instagram"
                  className="block text-xs font-medium text-[#3E0F22] mb-1.5"
                >
                  Link Instagram Resmi
                </label>
                <input
                  id="setting-instagram"
                  type="url"
                  value={settingsForm.instagramUrl}
                  onChange={(e) =>
                    setSettingsForm((prev) => ({
                      ...prev,
                      instagramUrl: e.target.value,
                    }))
                  }
                  placeholder="https://www.instagram.com/mira.fy"
                  className="w-full px-3.5 py-2.5 min-h-[46px] text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl focus:outline-none focus:border-[#6B1F3A]"
                />
              </div>

              <div className="pt-2 border-t border-[#FBEFF3] flex justify-end">
                <button
                  type="submit"
                  disabled={savingSettings || uploadingLogo}
                  className="w-full sm:w-auto px-6 py-3 min-h-[46px] text-sm font-semibold bg-[#6B1F3A] text-white rounded-xl hover:bg-[#3E0F22] disabled:opacity-60 transition-colors"
                >
                  {savingSettings ? 'Menyimpan...' : 'Simpan Pengaturan'}
                </button>
              </div>
            </form>
          </section>
        )}
      </main>

      {/* MODAL: TAMBAH / EDIT PRODUK */}
      {productModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#3E0F22]/55 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={() => setProductModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-[#F2DCE4] max-w-2xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-7 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#FBEFF3]">
              <h3 className="font-display text-2xl font-semibold text-[#3E0F22]">
                {editingProductId ? 'Edit Produk' : 'Tambah Produk Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                aria-label="Tutup form produk"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#7D495C] hover:bg-[#FBEFF3]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleProductSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#3E0F22] mb-1.5">
                    Nama Produk
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={productForm.name}
                    onChange={(e) =>
                      setProductForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="Contoh: HB Lotion Malam"
                    className="w-full px-3.5 py-2.5 min-h-[46px] text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl focus:outline-none focus:border-[#6B1F3A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#3E0F22] mb-1.5">
                    Kategori
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={60}
                    list="category-suggestions"
                    value={productForm.category}
                    onChange={(e) =>
                      setProductForm((prev) => ({ ...prev, category: e.target.value }))
                    }
                    placeholder="Contoh: Body Lotion"
                    className="w-full px-3.5 py-2.5 min-h-[46px] text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl focus:outline-none focus:border-[#6B1F3A]"
                  />
                  <datalist id="category-suggestions">
                    <option value="Body Lotion" />
                    <option value="Toner" />
                    <option value="Sabun Mandi" />
                    <option value="Paket Skincare" />
                  </datalist>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#3E0F22] mb-1.5">
                    Harga (angka, 0 = Hubungi admin)
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={100000000}
                    step={500}
                    value={productForm.price}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        price: Number(e.target.value),
                      }))
                    }
                    className="w-full px-3.5 py-2.5 min-h-[46px] text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl tabular-nums focus:outline-none focus:border-[#6B1F3A]"
                  />
                  <p className="text-[11px] text-[#6B1F3A] mt-1 tabular-nums">
                    Tampilan: {formatPrice(productForm.price)}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#3E0F22] mb-1.5">
                    Berat (gram atau -)
                  </label>
                  <input
                    type="text"
                    required
                    minLength={1}
                    maxLength={30}
                    value={productForm.weight}
                    onChange={(e) =>
                      setProductForm((prev) => ({ ...prev, weight: e.target.value }))
                    }
                    placeholder="Contoh: 120 atau -"
                    className="w-full px-3.5 py-2.5 min-h-[46px] text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl tabular-nums focus:outline-none focus:border-[#6B1F3A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#3E0F22] mb-1.5">
                    Ukuran / Isi
                  </label>
                  <input
                    type="text"
                    required
                    minLength={1}
                    maxLength={60}
                    value={productForm.sizeInfo}
                    onChange={(e) =>
                      setProductForm((prev) => ({ ...prev, sizeInfo: e.target.value }))
                    }
                    placeholder="Contoh: 100 ml"
                    className="w-full px-3.5 py-2.5 min-h-[46px] text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl focus:outline-none focus:border-[#6B1F3A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3E0F22] mb-1.5">
                  Keunggulan Produk
                </label>
                <textarea
                  required
                  rows={3}
                  minLength={1}
                  maxLength={2000}
                  value={productForm.benefits}
                  onChange={(e) =>
                    setProductForm((prev) => ({ ...prev, benefits: e.target.value }))
                  }
                  placeholder="Tuliskan keunggulan produk atau '-' jika belum diisi"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl focus:outline-none focus:border-[#6B1F3A]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3E0F22] mb-1.5">
                  Cara Penggunaan
                </label>
                <textarea
                  required
                  rows={3}
                  minLength={1}
                  maxLength={2000}
                  value={productForm.usage}
                  onChange={(e) =>
                    setProductForm((prev) => ({ ...prev, usage: e.target.value }))
                  }
                  placeholder="Tuliskan cara pemakaian produk atau '-' jika belum diisi"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl focus:outline-none focus:border-[#6B1F3A]"
                />
              </div>

              {/* Upload Foto Produk */}
              <div className="bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl p-4 space-y-3">
                <label className="block text-xs font-medium text-[#3E0F22]">
                  Foto Produk
                </label>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="w-24 h-24 rounded-xl overflow-hidden bg-white border border-[#F2DCE4] shrink-0">
                    <SafeImage
                      src={productForm.imageUrl}
                      alt="Pratinjau foto produk"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-1 space-y-2.5 w-full">
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold bg-white border border-[#E7A1B5] text-[#6B1F3A] rounded-xl cursor-pointer hover:bg-[#FBEFF3]">
                      <Upload className="w-4 h-4" />
                      <span>
                        {uploadingProductImg ? 'Memproses foto...' : 'Unggah Foto Produk'}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleProductImageUpload}
                        className="sr-only"
                      />
                    </label>
                    <div>
                      <select
                        aria-label="Atau pilih foto produk bawaan"
                        value={
                          PRESET_IMAGES.some((p) => p.url === productForm.imageUrl)
                            ? productForm.imageUrl
                            : ''
                        }
                        onChange={(e) => {
                          if (e.target.value) {
                            setProductForm((prev) => ({
                              ...prev,
                              imageUrl: e.target.value,
                            }));
                          }
                        }}
                        className="w-full px-3 py-2.5 text-xs bg-white border border-[#F2DCE4] rounded-xl text-[#7D495C]"
                      >
                        <option value="">Atau pilih foto galeri HB MR Skin...</option>
                        {PRESET_IMAGES.map((preset) => (
                          <option key={preset.url} value={preset.url}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="inline-flex items-center gap-2.5 text-sm text-[#3E0F22] cursor-pointer min-h-[44px]">
                  <input
                    type="checkbox"
                    checked={productForm.isFeatured}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        isFeatured: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 accent-[#6B1F3A]"
                  />
                  <span>Produk unggulan (maks. 3 di Beranda)</span>
                </label>

                <label className="inline-flex items-center gap-2.5 text-sm text-[#3E0F22] cursor-pointer min-h-[44px]">
                  <input
                    type="checkbox"
                    checked={productForm.isActive}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        isActive: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 accent-[#6B1F3A]"
                  />
                  <span>Aktif (tampil di website publik)</span>
                </label>
              </div>

              <div className="pt-4 border-t border-[#FBEFF3] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-4 py-2.5 min-h-[44px] text-sm font-medium bg-[#FFF9FA] border border-[#F2DCE4] text-[#7D495C] rounded-xl hover:text-[#3E0F22]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingProduct || uploadingProductImg}
                  className="px-5 py-2.5 min-h-[44px] text-sm font-semibold bg-[#6B1F3A] text-white rounded-xl hover:bg-[#3E0F22] disabled:opacity-60"
                >
                  {savingProduct ? 'Menyimpan...' : 'Simpan Produk'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: TAMBAH / EDIT TESTIMONI */}
      {testimonialModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#3E0F22]/55 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={() => setTestimonialModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-[#F2DCE4] max-w-lg w-full p-5 sm:p-7 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#FBEFF3]">
              <h3 className="font-display text-2xl font-semibold text-[#3E0F22]">
                {editingTestimonialId ? 'Edit Testimoni' : 'Tambah Testimoni Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setTestimonialModalOpen(false)}
                aria-label="Tutup form testimoni"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#7D495C] hover:bg-[#FBEFF3]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleTestimonialSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#3E0F22] mb-1.5">
                    Nama Customer
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={testimonialForm.customerName}
                    onChange={(e) =>
                      setTestimonialForm((prev) => ({
                        ...prev,
                        customerName: e.target.value,
                      }))
                    }
                    placeholder="Contoh: Siti Rahmawati"
                    className="w-full px-3.5 py-2.5 min-h-[46px] text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl focus:outline-none focus:border-[#6B1F3A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#3E0F22] mb-1.5">
                    Kota
                  </label>
                  <input
                    type="text"
                    required
                    minLength={1}
                    maxLength={80}
                    value={testimonialForm.city}
                    onChange={(e) =>
                      setTestimonialForm((prev) => ({
                        ...prev,
                        city: e.target.value,
                      }))
                    }
                    placeholder="Contoh: Palangkaraya"
                    className="w-full px-3.5 py-2.5 min-h-[46px] text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl focus:outline-none focus:border-[#6B1F3A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3E0F22] mb-1.5">
                  Isi Testimoni
                </label>
                <textarea
                  required
                  rows={4}
                  minLength={2}
                  maxLength={1000}
                  value={testimonialForm.content}
                  onChange={(e) =>
                    setTestimonialForm((prev) => ({
                      ...prev,
                      content: e.target.value,
                    }))
                  }
                  placeholder="Tuliskan pengalaman atau ulasan customer..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl focus:outline-none focus:border-[#6B1F3A]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <label className="inline-flex items-center gap-2.5 text-sm text-[#3E0F22] cursor-pointer min-h-[44px]">
                  <input
                    type="checkbox"
                    checked={testimonialForm.isVisible}
                    onChange={(e) =>
                      setTestimonialForm((prev) => ({
                        ...prev,
                        isVisible: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 accent-[#6B1F3A]"
                  />
                  <span>Tampilkan di website</span>
                </label>

                <label className="inline-flex items-center gap-2.5 text-sm text-[#7D495C] cursor-pointer min-h-[44px]">
                  <input
                    type="checkbox"
                    checked={testimonialForm.isExample}
                    onChange={(e) =>
                      setTestimonialForm((prev) => ({
                        ...prev,
                        isExample: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 accent-[#6B1F3A]"
                  />
                  <span>Tandai sebagai data contoh</span>
                </label>
              </div>

              <div className="pt-4 border-t border-[#FBEFF3] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setTestimonialModalOpen(false)}
                  className="px-4 py-2.5 min-h-[44px] text-sm font-medium bg-[#FFF9FA] border border-[#F2DCE4] text-[#7D495C] rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingTestimonial}
                  className="px-5 py-2.5 min-h-[44px] text-sm font-semibold bg-[#6B1F3A] text-white rounded-xl hover:bg-[#3E0F22] disabled:opacity-60"
                >
                  {savingTestimonial ? 'Menyimpan...' : 'Simpan Testimoni'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: KONFIRMASI HAPUS */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#3E0F22]/55 flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="bg-white rounded-2xl border border-[#F2DCE4] max-w-md w-full p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#3E0F22] mb-2">
                Konfirmasi Hapus
              </h3>
              <p className="text-sm text-[#7D495C] leading-relaxed">
                Apakah Anda yakin ingin menghapus{' '}
                {deleteTarget.type === 'product' ? 'produk' : 'testimoni'}{' '}
                <strong className="text-[#3E0F22]">{deleteTarget.label}</strong>? Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2.5 min-h-[44px] text-sm font-medium bg-[#FFF9FA] border border-[#F2DCE4] text-[#7D495C] rounded-xl"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="px-5 py-2.5 min-h-[44px] text-sm font-semibold bg-[#8A1C3E] text-white rounded-xl hover:bg-[#6B1F3A] disabled:opacity-60"
              >
                {deleting ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: PENGATURAN AKUN ADMIN (EMAIL & KATA SANDI) */}
      {accountModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#3E0F22]/55 flex items-center justify-center p-4"
          onClick={() => setAccountModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-[#F2DCE4] max-w-md w-full p-6 space-y-4 max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#FBEFF3]">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#3E0F22]">
                  Pengaturan Akun Admin
                </h3>
                <p className="text-xs text-[#7D495C] mt-0.5">
                  Email aktif: <strong className="text-[#3E0F22]">{user?.email}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAccountModalOpen(false)}
                aria-label="Tutup modal akun admin"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#7D495C] hover:bg-[#FBEFF3]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 p-1 bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setAccountModalTab('password');
                  setAccountModalMessage(null);
                }}
                className={`py-2 px-3 text-xs font-semibold rounded-lg transition-colors ${
                  accountModalTab === 'password'
                    ? 'bg-[#6B1F3A] text-white'
                    : 'text-[#7D495C] hover:text-[#3E0F22]'
                }`}
              >
                {hasPasswordProvider ? 'Ubah Kata Sandi' : 'Pasang Kata Sandi'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAccountModalTab('email');
                  setAccountModalMessage(null);
                }}
                className={`py-2 px-3 text-xs font-semibold rounded-lg transition-colors ${
                  accountModalTab === 'email'
                    ? 'bg-[#6B1F3A] text-white'
                    : 'text-[#7D495C] hover:text-[#3E0F22]'
                }`}
              >
                Ubah Email Admin
              </button>
            </div>

            {accountModalMessage && (
              <div
                role="alert"
                className={`p-3 rounded-xl border text-xs leading-relaxed ${
                  accountModalMessage.type === 'success'
                    ? 'bg-[#FBEFF3] border-[#E7A1B5] text-[#3E0F22]'
                    : 'bg-[#FDF1F4] border-[#D9829B] text-[#6B1F3A]'
                }`}
              >
                {accountModalMessage.text}
              </div>
            )}

            {accountModalTab === 'password' ? (
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                {!hasPasswordProvider ? (
                  <p className="text-xs text-[#7D495C] bg-[#FBEFF3] border border-[#F2DCE4] rounded-xl p-3 leading-relaxed">
                    Akun ini belum memiliki kata sandi. Pasang kata sandi baru (minimal 6 karakter) agar Anda bisa masuk menggunakan Email &amp; Kata Sandi tanpa perlu Google.
                  </p>
                ) : (
                  <div>
                    <label className="block text-xs font-medium text-[#3E0F22] mb-1.5">
                      Kata Sandi Saat Ini (opsional, diisi jika diminta konfirmasi)
                    </label>
                    <input
                      type="password"
                      autoComplete="current-password"
                      value={currentPasswordForAuth}
                      onChange={(e) => setCurrentPasswordForAuth(e.target.value)}
                      placeholder="Kosongkan jika baru saja login"
                      className="w-full px-3.5 py-2.5 min-h-[46px] text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl focus:outline-none focus:border-[#6B1F3A]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#3E0F22] mb-1.5">
                    Kata Sandi Baru (min. 6 karakter)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Masukkan kata sandi baru"
                    className="w-full px-3.5 py-2.5 min-h-[46px] text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl focus:outline-none focus:border-[#6B1F3A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3E0F22] mb-1.5">
                    Konfirmasi Kata Sandi Baru
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi kata sandi baru"
                    className="w-full px-3.5 py-2.5 min-h-[46px] text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl focus:outline-none focus:border-[#6B1F3A]"
                  />
                </div>
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setAccountModalOpen(false)}
                    className="px-4 py-2.5 min-h-[44px] text-sm font-medium bg-[#FFF9FA] border border-[#F2DCE4] text-[#7D495C] rounded-xl"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={savingAccount}
                    className="px-5 py-2.5 min-h-[44px] text-sm font-semibold bg-[#6B1F3A] text-white rounded-xl hover:bg-[#3E0F22] disabled:opacity-60"
                  >
                    {savingAccount
                      ? 'Menyimpan...'
                      : hasPasswordProvider
                        ? 'Simpan Kata Sandi'
                        : 'Pasang Kata Sandi'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleEmailChangeSubmit} className="space-y-4">
                <p className="text-xs text-[#7D495C] bg-[#FBEFF3] border border-[#F2DCE4] rounded-xl p-3 leading-relaxed">
                  Tautan verifikasi akan dikirim ke email baru Anda. Setelah klik tautan verifikasi di kotak masuk email baru, email admin otomatis berubah dan Anda dapat langsung login dengan email baru tersebut.
                </p>

                <div>
                  <label className="block text-xs font-medium text-[#3E0F22] mb-1.5">
                    Email Admin Baru
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder="namaemailbaru@gmail.com"
                    className="w-full px-3.5 py-2.5 min-h-[46px] text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl focus:outline-none focus:border-[#6B1F3A]"
                  />
                </div>

                {hasPasswordProvider && (
                  <div>
                    <label className="block text-xs font-medium text-[#3E0F22] mb-1.5">
                      Kata Sandi Saat Ini (opsional, diisi jika diminta konfirmasi)
                    </label>
                    <input
                      type="password"
                      autoComplete="current-password"
                      value={currentPasswordForAuth}
                      onChange={(e) => setCurrentPasswordForAuth(e.target.value)}
                      placeholder="Kosongkan jika baru saja login"
                      className="w-full px-3.5 py-2.5 min-h-[46px] text-sm bg-[#FFF9FA] border border-[#F2DCE4] rounded-xl focus:outline-none focus:border-[#6B1F3A]"
                    />
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setAccountModalOpen(false)}
                    className="px-4 py-2.5 min-h-[44px] text-sm font-medium bg-[#FFF9FA] border border-[#F2DCE4] text-[#7D495C] rounded-xl"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={savingAccount}
                    className="px-5 py-2.5 min-h-[44px] text-sm font-semibold bg-[#6B1F3A] text-white rounded-xl hover:bg-[#3E0F22] disabled:opacity-60"
                  >
                    {savingAccount ? 'Mengirim...' : 'Kirim Verifikasi Email'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
