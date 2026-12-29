import React from 'react';
import { RefreshCw, RotateCcw, AlertTriangle } from 'lucide-react';

interface AppErrorBoundaryProps {
  children: React.ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class AppErrorBoundary extends React.Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  constructor(props: AppErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error: unknown): AppErrorBoundaryState {
    const msg =
      error instanceof Error && error.message
        ? error.message
        : 'Ralat tidak dijangka telah berlaku.';
    return {
      hasError: true,
      errorMessage: msg,
    };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo): void {
    // Log quietly for diagnostics without crashing the host window
    if (typeof console !== 'undefined' && typeof console.error === 'function') {
      console.error('[Pejabat] Pemulihan ralat aplikasi:', error, info?.componentStack);
    }
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  private handleReload = (): void => {
    try {
      window.location.reload();
    } catch {
      this.setState({ hasError: false, errorMessage: '' });
    }
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-[#efece1] text-[#0f1c30] flex items-center justify-center p-5 font-sans">
          <div className="w-full max-w-md bg-white border-2 border-[#0f1c30] rounded-2xl shadow-xl p-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center mx-auto text-amber-700">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-lg font-extrabold text-[#0f1c30]">
                Aplikasi Dipulihkan daripada Ralat
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                Sesuatu yang tidak dijangka berlaku semasa memaparkan dokumen atau
                gambar. Fail yang telah disimpan dalam Laci kekal selamat secara luar
                talian.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={this.handleRetry}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0f1c30] text-white text-sm font-bold hover:bg-[#1a2f4f] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>Cuba Semula</span>
              </button>
              <button
                type="button"
                onClick={this.handleReload}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#efece1] text-[#0f1c30] border border-[#0f1c30]/35 text-sm font-bold hover:bg-[#e5e0cf] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4 shrink-0" />
                <span>Muat Semula</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
