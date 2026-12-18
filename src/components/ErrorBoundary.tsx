import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Terjadi kendala saat memuat data.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFF9FA] text-[#3E0F22] flex items-center justify-center px-6 py-16">
          <div className="max-w-md w-full bg-white border border-[#F2DCE4] rounded-2xl p-8 text-center shadow-[0_8px_28px_rgba(107,31,58,0.06)]">
            <h2 className="font-display text-2xl font-semibold mb-3 text-[#6B1F3A]">
              Terjadi Gangguan Koneksi
            </h2>
            <p className="text-sm text-[#7D495C] leading-relaxed mb-6">
              Halaman mengalami kendala saat mengakses data katalog. Silakan muat ulang halaman untuk mencoba lagi.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-medium bg-[#6B1F3A] text-white rounded-lg hover:bg-[#3E0F22] transition-colors whitespace-nowrap"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
