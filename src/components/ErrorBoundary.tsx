import { Component, type ErrorInfo, type ReactNode } from 'react';
import { BarberCrownLogo } from './Icons';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Application ErrorBoundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      let friendly = 'Gözlənilməz xəta baş verdi. Zəhmət olmasa səhifəni yeniləyin.';
      if (this.state.errorMessage.includes('Missing or insufficient permissions')) {
        friendly = 'Bu əməliyyat üçün icazəniz yoxdur və ya sessiya yenilənməlidir.';
      }

      return (
        <div className="min-h-screen bg-[#0B0A09] text-[#FAF6F0] flex items-center justify-center p-6">
          <div className="w-full max-w-[380px] rounded-[24px] warm-card p-6 text-center space-y-4">
            <div className="flex justify-center">
              <BarberCrownLogo className="w-12 h-12" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#FAF6F0]">Xəta baş verdi</h2>
            <p className="text-sm text-[#ACA295] leading-relaxed">{friendly}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="cta-gold-btn w-full py-3 rounded-full text-sm font-bold transition-transform active:scale-95"
            >
              Səhifəni yenilə
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
