// ============================================================================
// FLOATING CLIPBOARD COPY BADGE NOTIFICATION (SVG & PNG CONFIRMATION)
// ============================================================================
// Features:
// 1. Sleek floating pill/card badge confirming SVG markup or PNG raster copy.
// 2. Auto-dismisses cleanly after 3.2 seconds with manual close button (44px hit).
// 3. Responsive across 360px-1440px+ without overlapping or horizontal overflow.
// ============================================================================

import React, { useEffect } from "react";
import { CheckCircle2, FileCode2, Image as ImageIcon, X } from "lucide-react";

export interface ClipboardCopyEvent {
  format: "PNG" | "SVG";
  barcodeType: string;
  payloadPreview: string;
  timestamp: number;
}

interface ClipboardCopyBadgeProps {
  event: ClipboardCopyEvent | null;
  onDismiss: () => void;
}

export const ClipboardCopyBadge: React.FC<ClipboardCopyBadgeProps> = ({
  event,
  onDismiss,
}) => {
  useEffect(() => {
    if (!event) return;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [event, onDismiss]);

  if (!event) return null;

  const isSvg = event.format === "SVG";

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-4 left-4 right-4 sm:left-auto sm:right-6 sm:top-20 z-[3100] flex justify-end pointer-events-none"
    >
      <div
        className={`pointer-events-auto w-full sm:w-auto sm:max-w-sm rounded-2xl border px-4 py-3 shadow-2xl backdrop-blur-md flex items-center gap-3 animate-fade ${
          isSvg
            ? "bg-slate-900/95 border-indigo-500/50 text-white"
            : "bg-slate-900/95 border-emerald-500/50 text-white"
        }`}
      >
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
            isSvg ? "bg-indigo-500/20 text-indigo-400" : "bg-emerald-500/20 text-emerald-400"
          }`}
        >
          {isSvg ? <FileCode2 className="w-5 h-5" /> : <ImageIcon className="w-5 h-5" />}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${isSvg ? "text-indigo-400" : "text-emerald-400"}`} />
            <span className="text-xs font-extrabold tracking-tight">
              {event.format} Copied to Clipboard
            </span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                isSvg
                  ? "bg-indigo-600/30 text-indigo-300 border border-indigo-400/30"
                  : "bg-emerald-600/30 text-emerald-300 border border-emerald-400/30"
              }`}
            >
              {event.format}
            </span>
          </div>
          <p className="text-[11px] text-slate-300 font-mono truncate mt-0.5">
            {event.barcodeType} • {event.payloadPreview}
          </p>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss clipboard notification"
          className="relative after:content-[''] after:absolute after:-inset-2 w-7 h-7 min-w-[28px] min-h-[28px] rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
