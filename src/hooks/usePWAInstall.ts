import { useEffect, useState } from 'react';
import {
  detectIsMobile,
  detectPlatform,
  recordAppInstalled,
  type DevicePlatform,
} from '../lib/analytics';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __barcoderDeferredPrompt?: BeforeInstallPromptEvent | null;
    __barcoderAppInstalled?: boolean;
  }
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(() =>
    typeof window !== 'undefined' ? window.__barcoderDeferredPrompt || null : null
  );
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [isIOS, setIsIOS] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [platform, setPlatform] = useState<DevicePlatform>('desktop');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
      Boolean(window.__barcoderAppInstalled);
    setIsInstalled(isStandalone);

    const detectedPlatform = detectPlatform();
    setPlatform(detectedPlatform);
    setIsIOS(detectedPlatform === 'ios');
    setIsMobile(detectIsMobile());

    if (window.__barcoderDeferredPrompt) {
      setDeferredPrompt(window.__barcoderDeferredPrompt);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      window.__barcoderDeferredPrompt = promptEvent;
      setDeferredPrompt(promptEvent);
    };

    const handleAppInstalled = () => {
      window.__barcoderDeferredPrompt = null;
      window.__barcoderAppInstalled = true;
      setIsInstalled(true);
      setDeferredPrompt(null);
      recordAppInstalled();
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async (): Promise<boolean> => {
    const promptToUse = deferredPrompt || (typeof window !== 'undefined' ? window.__barcoderDeferredPrompt : null);
    if (!promptToUse) return false;

    await promptToUse.prompt();
    const { outcome } = await promptToUse.userChoice;
    window.__barcoderDeferredPrompt = null;
    setDeferredPrompt(null);

    if (outcome === 'accepted') {
      window.__barcoderAppInstalled = true;
      setIsInstalled(true);
      recordAppInstalled();
      return true;
    }
    return false;
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    isMobile,
    platform,
    install,
  };
}

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}
