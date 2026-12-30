import React, { useState, useEffect, useRef } from "react";
import { Search, Command, QrCode, ScanLine, Printer, Tag, Truck, FileSpreadsheet, X, Sparkles, FolderKanban } from "lucide-react";

interface StudioCommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  onNavigate: (path: string) => void;
  onOpenDrawer: (drawerId: string) => void;
  onOpenPrinterBridge?: () => void;
  showToast: (msg: string) => void;
}

export const StudioCommandPalette: React.FC<StudioCommandPaletteProps> = ({
  isOpen,
  onClose,
  isDarkMode,
  onNavigate,
  onOpenDrawer,
  onOpenPrinterBridge,
  showToast: _showToast,
}) => {
  const [query, setQuery] = useState<string>("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery("");
    }
  }, [isOpen]);

  // Escape key dismissal when palette is open
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const COMMAND_ITEMS = [
    { label: "Main Multi-Format Studio", cat: "Studio", icon: QrCode, action: () => onNavigate("/") },
    ...(onOpenPrinterBridge
      ? [{ label: "Direct Thermal Printer Bridge (ZPL/TSPL)", cat: "Hardware", icon: Printer, action: onOpenPrinterBridge }]
      : []),
    { label: "Scan & Verify Barcode", cat: "Pro Studio", icon: ScanLine, action: () => onOpenDrawer("scan-verify") },
    { label: "Thermal Roll PDF Generator", cat: "Pro Studio", icon: Printer, action: () => onOpenDrawer("thermal-roll") },
    { label: "Specialty Mini Tags (Jewelry/Apparel/Rx)", cat: "Pro Studio", icon: Tag, action: () => onOpenDrawer("mini-tags") },
    { label: "Retail MRP A4 Stickers", cat: "Pro Studio", icon: Tag, action: () => onOpenDrawer("retail") },
    { label: "QR Standee Builder", cat: "Pro Studio", icon: QrCode, action: () => onOpenDrawer("standee") },
    { label: "CSV to Unique MRP Booklet", cat: "Pro Studio", icon: FileSpreadsheet, action: () => onOpenDrawer("csv-mrp") },
    { label: "4×6 Shipping Label Builder", cat: "Pro Studio", icon: Truck, action: () => onOpenDrawer("shipping") },
    { label: "Bulk Batch Generator & ZIP", cat: "Tools", icon: Sparkles, action: () => onNavigate("/bulk-barcode-generator") },
    { label: "Online Camera Barcode Scanner", cat: "Tools", icon: ScanLine, action: () => onNavigate("/barcode-scanner") },
    { label: "Saved Projects Vault", cat: "Vault", icon: FolderKanban, action: () => onNavigate("/saved-projects") },
    { label: "Developer SDK & Formulas", cat: "Docs", icon: Command, action: () => onNavigate("/developer-sdk") },
  ];

  const filtered = COMMAND_ITEMS.filter((item) =>
    item.label.toLowerCase().includes(query.toLowerCase()) ||
    item.cat.toLowerCase().includes(query.toLowerCase())
  );

  const modalBg = isDarkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-900";
  const itemHover = isDarkMode ? "hover:bg-slate-800 text-slate-200" : "hover:bg-slate-100 text-slate-800";

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-20 px-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Studio Command Palette"
    >
      <div
        className={`w-full max-w-xl max-h-[85vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden ${modalBg}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header */}
        <div className={`p-3 sm:p-3.5 border-b flex items-center gap-2.5 ${isDarkMode ? "border-slate-800 bg-slate-950/40" : "border-slate-200 bg-slate-50"}`}>
          <Search className="w-5 h-5 text-blue-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command, generator, or pro tool (e.g. Thermal, Jewelry, Bulk)..."
            aria-label="Search studio commands"
            className="w-full bg-transparent text-xs sm:text-sm font-medium outline-none placeholder:text-slate-500"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Studio Command Palette"
            title="Close (Esc)"
            className={`min-w-[44px] min-h-[44px] rounded-xl border text-xs flex items-center justify-center cursor-pointer shrink-0 transition-colors ${
              isDarkMode ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700" : "bg-white border-slate-300 text-slate-600 hover:bg-slate-100"
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Command List */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.length > 0 ? (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={`${item.label}-${idx}`}
                  type="button"
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  className={`w-full px-3 py-2.5 rounded-xl text-left flex items-center justify-between gap-3 cursor-pointer transition-colors ${itemHover}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      isDarkMode ? "bg-slate-800 text-blue-400" : "bg-blue-50 text-blue-600"
                    }`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-xs font-bold truncate">{item.label}</span>
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md shrink-0 ${
                    isDarkMode ? "bg-slate-800 text-slate-400" : "bg-slate-200/70 text-slate-600"
                  }`}>
                    {item.cat}
                  </span>
                </button>
              );
            })
          ) : (
            <div className="py-10 text-center text-xs text-slate-500">
              No matching studio commands found for &ldquo;{query}&rdquo;
            </div>
          )}
        </div>

        <div className={`px-3.5 py-2.5 border-t text-[11px] flex items-center justify-between text-slate-400 ${
          isDarkMode ? "border-slate-800 bg-slate-950/60" : "border-slate-200 bg-slate-100"
        }`}>
          <span>Press <strong>Esc</strong> to close</span>
          <span>Barcoder Pro Command Hub</span>
        </div>
      </div>
    </div>
  );
};
