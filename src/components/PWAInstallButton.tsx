import React, { useEffect, useState } from 'react';
import { usePWAInstall, useOnlineStatus } from '../hooks/usePWAInstall';
import { recordInstallPromptClick } from '../lib/analytics';

interface PWAInstallButtonProps {
  onShowToast?: (msg: string) => void;
}

interface MobileInstallGuideModalProps {
  isOpen: boolean;
  isIOS: boolean;
  onClose: () => void;
}

const MobileInstallGuideModal: React.FC<MobileInstallGuideModalProps> = ({
  isOpen,
  isIOS,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[2500] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-guide-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-700 p-5 text-white shadow-2xl space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 id="pwa-install-guide-title" className="text-base font-bold text-white">
            {isIOS ? 'Install on iPhone / iPad' : 'Install Barcoder Pro Mobile App'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center text-sm font-bold cursor-pointer transition-colors shrink-0"
            aria-label="Close app install guide"
          >
            ✕
          </button>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Install <strong>Barcoder Pro</strong> as a standalone mobile app for instant 1-tap offline barcode &amp; QR generation:
        </p>
        {isIOS ? (
          <ol className="text-xs text-slate-200 space-y-2 list-decimal list-inside bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
            <li>Tap the <strong>Share</strong> icon in your Safari toolbar.</li>
            <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
            <li>Tap <strong>Add</strong> in the top-right corner.</li>
          </ol>
        ) : (
          <ol className="text-xs text-slate-200 space-y-2 list-decimal list-inside bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
            <li>Tap your mobile browser menu icon (<strong>⋮</strong> or <strong>⋯</strong>).</li>
            <li>Select <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
            <li>Tap <strong>Install</strong> to launch directly from your home screen.</li>
          </ol>
        )}
        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[40px] rounded-xl bg-blue-600 hover:bg-blue-500 py-2 text-xs font-bold text-white transition-colors cursor-pointer"
        >
          Got It
        </button>
      </div>
    </div>
  );
};

function readCookieResolved(): boolean {
  try {
    return (
      localStorage.getItem("cookie_consent_accepted") === "true" ||
      sessionStorage.getItem("cookie_banner_dismissed_session") === "1"
    );
  } catch {
    return false;
  }
}

export const PWADownloadBanner: React.FC<{ onShowToast?: (msg: string) => void }> = ({ onShowToast }) => {
  const { isInstallable, isInstalled, isIOS, isMobile, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState<boolean>(false);
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem("barcoder_pwa_dismissed_v2") === "true";
    } catch {
      return false;
    }
  });

  const shouldShow = !isInstalled && !dismissed;

  useEffect(() => {
    try {
      window.dispatchEvent(
        new CustomEvent("barcoder:pwa-state", { detail: { visible: shouldShow } })
      );
    } catch {}
  }, [shouldShow]);

  if (!shouldShow) {
    return null;
  }

  return (
    <>
      <div
        data-pwa-install-banner="true"
        className="w-full max-w-full overflow-x-clip bg-gradient-to-r from-blue-900/95 via-indigo-900/95 to-slate-900/95 border-b border-blue-500/30 px-2.5 sm:px-4 py-1.5 sm:py-2 text-white flex items-center justify-between gap-2 text-xs z-40 relative shadow-md"
      >
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
          <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-blue-600 flex items-center justify-center shrink-0 shadow-sm text-xs font-black">
            📱
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-extrabold truncate text-white text-[11px] sm:text-xs leading-tight">Install Barcoder Pro App</p>
            <p className="text-[9px] sm:text-[10px] text-blue-200 truncate block leading-tight">Install for fast POS and batch labeling</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={async () => {
              recordInstallPromptClick('banner', isInstallable);
              if (isInstallable) {
                const accepted = await install();
                if (accepted && onShowToast) {
                  onShowToast('📲 Barcoder Pro installed successfully!');
                }
              } else {
                setShowGuideModal(true);
              }
            }}
            className="px-2 sm:px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-[10px] sm:text-[11px] transition-colors shadow-sm cursor-pointer whitespace-nowrap min-h-[30px]"
          >
            Install App
          </button>
          <button
            type="button"
            onClick={() => {
              setDismissed(true);
              try {
                localStorage.setItem("barcoder_pwa_dismissed_v2", "true");
              } catch {}
            }}
            aria-label="Close install banner"
            className="w-9 h-9 sm:w-11 sm:h-11 min-w-[36px] sm:min-w-[44px] min-h-[36px] sm:min-h-[44px] rounded-lg sm:rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 flex items-center justify-center text-xs sm:text-sm font-bold transition-colors cursor-pointer shrink-0"
            title="Close"
          >
            ✕
          </button>
        </div>
      </div>

      <MobileInstallGuideModal
        isOpen={showGuideModal}
        isIOS={isIOS}
        onClose={() => setShowGuideModal(false)}
      />
    </>
  );
};

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ onShowToast }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState<boolean>(false);

  if (isInstalled) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={async () => {
          recordInstallPromptClick('header', isInstallable);
          if (isInstallable) {
            const accepted = await install();
            if (accepted && onShowToast) {
              onShowToast('📲 Barcoder Pro installed! Launch anytime offline from your home screen.');
            }
          } else {
            setShowGuideModal(true);
          }
        }}
        className="flex items-center gap-1 px-1.5 sm:px-2.5 py-1 rounded-full border transition-all text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider select-none cursor-pointer whitespace-nowrap shrink-0 min-w-0 max-w-[100vw] min-h-[30px] sm:min-h-[32px] shadow-sm bg-blue-600 hover:bg-blue-500 text-white border-blue-400/40 active:scale-95"
        title="Install Barcoder Pro as a standalone mobile / desktop app"
        aria-label="Install App"
      >
        <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        <span className="truncate">Install App</span>
      </button>

      <MobileInstallGuideModal
        isOpen={showGuideModal}
        isIOS={isIOS}
        onClose={() => setShowGuideModal(false)}
      />
    </>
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
