import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackTitle?: string;
  fallbackMessage?: string;
  compact?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected display error.' };
  }

  override componentDidCatch(_error: Error, _info: React.ErrorInfo): void {
    // Error UI is displayed directly to the user; avoid leaking stack traces in production UI.
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  override render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (this.props.compact) {
      return (
        <div className="fixed bottom-5 right-5 z-40 max-w-xs rounded-xl bg-white border border-[#FECACA] shadow-lg p-3 text-xs text-[#7F1D1D] flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#B91C1C]" />
          <div className="space-y-1.5">
            <div className="font-bold">{this.props.fallbackTitle || 'Widget unavailable'}</div>
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center gap-1 font-semibold text-[#1A438B] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Retry
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6 bg-[#F4F6FA]">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#CBD5E1] p-6 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-[#FEE2E2] text-[#B91C1C] flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-lg font-extrabold text-[#0E2247]">
              {this.props.fallbackTitle || 'Something went wrong'}
            </h1>
            <p className="text-sm text-[#475569]">
              {this.props.fallbackMessage ||
                'This view encountered an unexpected error. You can retry or reload the page safely.'}
            </p>
          </div>
          <div className="flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#1A438B] hover:bg-[#0E2247] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Try Again
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-[#334155] border border-[#CBD5E1] hover:bg-[#F8FAFC] cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      </div>
    );
  }
}
