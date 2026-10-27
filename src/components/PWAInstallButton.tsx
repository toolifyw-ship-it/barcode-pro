import React, { useState } from 'react';
import { usePWAInstall, useOnlineStatus } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  onShowToast?: (msg: string) => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ onShowToast }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState<boolean>(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={async () => {
          const accepted = await install();
          if (accepted && onShowToast) {
            onShowToast('📲 Barcoder Pro installed! Launch anytime offline from your home screen.');
          }
        }}
        className="flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-full border transition-all text-[10px] sm:text-[11px] font-bold select-none cursor-pointer whitespace-nowrap shrink-0 min-h-[32px] sm:min-h-[34px] shadow-sm bg-blue-600 hover:bg-blue-500 text-white border-blue-400/40 active:scale-95"
        title="Install Barcoder Pro App for 1-Click Offline & Desktop Access"
        aria-label="Install Barcoder Pro App"
      >
        <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        <span className="hidden sm:inline">Install App</span>
        <span className="sm:hidden">App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full border transition-all text-[10px] sm:text-[11px] font-bold select-none cursor-pointer whitespace-nowrap shrink-0 min-h-[32px] sm:min-h-[34px] shadow-sm bg-blue-600 hover:bg-blue-500 text-white border-blue-400/40 active:scale-95"
          title="Add Barcoder Pro to iPhone / iPad Home Screen"
          aria-label="Install on iOS"
        >
          <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          <span>Install</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-[2500] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-700 p-5 text-white shadow-2xl space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white">Install on iPhone / iPad</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="w-7 h-7 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center text-xs font-bold cursor-pointer"
                  aria-label="Close guide"
                >
                  ✕
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Install <strong>Barcoder Pro</strong> on your home screen for instant 1-tap offline barcode generation:
              </p>
              <ol className="text-xs text-slate-200 space-y-2 list-decimal list-inside bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
                <li>Tap the <strong>Share</strong> icon in your Safari toolbar.</li>
                <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong> in the top-right corner.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full rounded-xl bg-blue-600 hover:bg-blue-500 py-2.5 text-xs font-bold text-white transition-colors cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        if (navigator.clipboard) {
          navigator.clipboard.writeText(window.location.origin);
          onShowToast?.('⭐ URL Copied! Press Ctrl+D (or ⌘+D on Mac) to save Barcoder Pro for daily access');
        } else {
          onShowToast?.('⭐ Press Ctrl+D (or ⌘+D on Mac) to bookmark Barcoder Pro');
        }
      }}
      className="hidden md:flex items-center gap-1 px-2.5 py-1 rounded-full border transition-all text-[10px] sm:text-[11px] font-bold select-none cursor-pointer whitespace-nowrap shrink-0 min-h-[32px] sm:min-h-[34px] shadow-sm bg-slate-800/80 hover:bg-slate-700 text-amber-300 border-amber-500/30 active:scale-95"
      title="Bookmark Barcoder Pro for instant daily access (Ctrl+D)"
      aria-label="Bookmark Barcoder Pro"
    >
      <span>⭐</span>
      <span>Bookmark</span>
    </button>
  );
};

export const OfflineReadyIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-[2400] max-w-[calc(100vw-2rem)] flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white shadow-xl border border-amber-400/30"
    >
      <span className="h-2 w-2 rounded-full bg-white shrink-0" />
      <span className="truncate">Offline Mode — Local Barcode Engine Ready</span>
    </div>
  );
};
