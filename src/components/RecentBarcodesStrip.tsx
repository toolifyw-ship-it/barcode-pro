import React from "react";
import { Clock, Pin, Trash2 } from "lucide-react";

export interface RecentBarcodeEntry {
  id: string;
  data: string;
  type: string;
  timestamp: number;
  pinned?: boolean;
}

interface RecentBarcodesStripProps {
  isDarkMode: boolean;
  items: RecentBarcodeEntry[];
  activeData: string;
  activeType: string;
  onRestore: (entry: RecentBarcodeEntry) => void;
  onClearAll: () => void;
}

export const RecentBarcodesStrip: React.FC<RecentBarcodesStripProps> = ({
  isDarkMode,
  items,
  activeData,
  activeType,
  onRestore,
  onClearAll,
}) => {
  const visibleItems = items.slice(0, 10);
  if (visibleItems.length === 0) return null;

  return (
    <div
      data-recent-strip="true"
      className="mt-2 flex items-center gap-1.5 min-w-0 max-w-full"
      aria-label="Recent auto-saved barcodes"
    >
      <span
        className={`flex items-center gap-1 text-[9.5px] font-extrabold uppercase tracking-wider shrink-0 ${
          isDarkMode ? "text-slate-400" : "text-slate-500"
        }`}
        title="Auto-saved locally in your browser"
      >
        <Clock className="w-3 h-3 shrink-0" />
        <span>Recent</span>
      </span>

      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none flex-1 min-w-0 py-0.5">
        {visibleItems.map((item) => {
          const isCurrent =
            item.data === activeData.trim() && item.type === activeType;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onRestore(item)}
              title={`Restore ${item.type}: ${item.data}`}
              className={`min-h-[44px] px-2.5 py-1 rounded-lg border text-[10.5px] font-mono flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                isCurrent
                  ? "bg-blue-600 border-blue-600 text-white"
                  : isDarkMode
                    ? "bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800 hover:border-slate-500"
                    : "bg-white border-slate-300 text-slate-800 hover:bg-slate-100 hover:border-slate-400"
              }`}
            >
              {item.pinned && <Pin className="w-2.5 h-2.5 text-amber-400 shrink-0" />}
              <span
                className={`text-[9px] font-sans font-black uppercase px-1 rounded ${
                  isCurrent
                    ? "bg-blue-700 text-blue-100"
                    : isDarkMode
                      ? "bg-slate-800 text-blue-400"
                      : "bg-slate-100 text-blue-700"
                }`}
              >
                {item.type}
              </span>
              <span className="truncate max-w-[115px]">{item.data}</span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onClearAll}
        title="Clear unpinned recent barcodes"
        aria-label="Clear recent barcodes"
        className={`min-h-[44px] min-w-[44px] p-1.5 rounded-lg border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
          isDarkMode
            ? "bg-slate-900 border-slate-800 text-slate-400 hover:text-rose-400 hover:border-slate-700"
            : "bg-white border-slate-200 text-slate-500 hover:text-rose-600 hover:border-slate-300"
        }`}
      >
        <Trash2 className="w-3 h-3" />
      </button>
    </div>
  );
};
