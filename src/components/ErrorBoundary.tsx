import React, { Component, ErrorInfo, ReactNode } from "react";
import { isDynamicImportError } from "../lib/lazyWithRetry";

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught application error caught by ErrorBoundary:", error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleReset = () => {
    try {
      localStorage.removeItem("last_barcode_type");
      sessionStorage.clear();
    } catch {}
    window.location.href = "/";
  };

  public render() {
    if (this.state.hasError) {
      const isChunkError = isDynamicImportError(this.state.error);
      return (
        <div className="min-h-screen bg-[#0b0f1a] text-white flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-slate-900/90 border border-slate-800 rounded-2xl p-6 text-center shadow-2xl backdrop-blur-md">
            <div className="w-16 h-16 bg-red-500/10 text-red-400 border border-red-500/20 rounded-2xl mx-auto flex items-center justify-center text-3xl mb-4 font-bold">
              !
            </div>
            <h2 className="text-xl font-bold text-slate-100 mb-2">
              {isChunkError ? "App Update Available" : "Something went wrong"}
            </h2>
            <p className="text-sm text-slate-400 mb-6 leading-relaxed">
              {isChunkError
                ? "A module update was deployed while this tab was open. Reload to fetch the latest bundle cleanly—your saved barcodes remain intact."
                : "Barcoder Pro encountered an unexpected issue. Your barcode data is securely stored locally in your browser."}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={this.handleReload}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-blue-600/30 cursor-pointer"
              >
                Reload Application
              </button>
              <button
                onClick={this.handleReset}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold rounded-xl transition-all border border-slate-700 cursor-pointer"
              >
                Reset to Default
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
