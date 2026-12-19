import React, { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Download,
  FileCode2,
  FileText,
  QrCode,
  RotateCcw,
  Sparkles,
  Wifi,
  IndianRupee,
  MessageCircle,
  BookmarkPlus,
  Trash2,
} from "lucide-react";
import {
  buildQrStandeeSvg,
  buildStandeeQrPayload,
  DEFAULT_QR_STANDEE_CONFIG,
  downloadQrStandeePng,
  exportQrStandeePdf,
  parseExistingPayloadIntoStandee,
  QR_STANDEE_PAPER_FORMATS,
  QR_STANDEE_TEMPLATES,
  QR_STANDEE_THEMES,
  renderQrStandeeCanvas,
  type QrStandeeConfig,
  type QrStandeeTemplateId,
  type WifiEncryptionType,
} from "../lib/qrStandee";
import {
  BARCODER_BRAND_KIT_EVENT,
  loadShopBrandKit,
  type ShopBrandKit,
} from "../lib/shopBrandKit";

const STANDEE_DRAFT_KEY = "barcoderpro_qr_standee_draft_v1";
const STANDEE_SAVED_KEY = "barcoderpro_qr_standee_saved_v1";
const MAX_SAVED_STANDEES = 8;

interface SavedStandeePreset {
  id: string;
  label: string;
  savedAt: string;
  config: QrStandeeConfig;
}

function loadStandeeDraft(): QrStandeeConfig {
  if (typeof window === "undefined") return DEFAULT_QR_STANDEE_CONFIG;
  try {
    const raw = localStorage.getItem(STANDEE_DRAFT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<QrStandeeConfig>;
      return { ...DEFAULT_QR_STANDEE_CONFIG, ...parsed };
    }
    const kit = loadShopBrandKit();
    if (kit.enabled && kit.shopName) {
      return {
        ...DEFAULT_QR_STANDEE_CONFIG,
        businessName: kit.shopName,
      };
    }
    return DEFAULT_QR_STANDEE_CONFIG;
  } catch {
    return DEFAULT_QR_STANDEE_CONFIG;
  }
}

function loadSavedStandees(): SavedStandeePreset[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STANDEE_SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_SAVED_STANDEES) : [];
  } catch {
    return [];
  }
}

interface QrStandeeBuilderProps {
  isDarkMode: boolean;
  currentInput: string;
  onApplyPayload: (payload: string) => void;
  showToast: (msg: string) => void;
  embeddedInTab?: boolean;
}

export const QrStandeeBuilder: React.FC<QrStandeeBuilderProps> = ({
  isDarkMode,
  currentInput,
  onApplyPayload,
  showToast,
  embeddedInTab = false,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const expanded = embeddedInTab ? true : isExpanded;
  const [config, setConfig] = useState<QrStandeeConfig>(() => loadStandeeDraft());
  const [savedPresets, setSavedPresets] = useState<SavedStandeePreset[]>(() => loadSavedStandees());
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [isExportingPng, setIsExportingPng] = useState<boolean>(false);
  const [isExportingSvg, setIsExportingSvg] = useState<boolean>(false);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Auto-save active draft to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STANDEE_DRAFT_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [config]);

  useEffect(() => {
    const onKitUpdate = (e: Event) => {
      const kit = (e as CustomEvent<ShopBrandKit>).detail;
      if (!kit || !kit.enabled || !kit.shopName) return;
      setConfig((prev) => ({
        ...prev,
        businessName: kit.shopName,
      }));
    };
    window.addEventListener(BARCODER_BRAND_KIT_EVENT, onKitUpdate);
    return () => window.removeEventListener(BARCODER_BRAND_KIT_EVENT, onKitUpdate);
  }, []);

  // Persist named saved presets
  useEffect(() => {
    try {
      localStorage.setItem(STANDEE_SAVED_KEY, JSON.stringify(savedPresets));
    } catch {
      // Ignore storage errors
    }
  }, [savedPresets]);

  // Support deep-link auto-open from SEO landing pages (?drawer=standee&tpl=upi_counter|wifi_guest|whatsapp_order)
  useEffect(() => {
    const checkDeepLink = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        if (params.get("drawer") !== "standee") return;
        const tplParam = params.get("tpl");
        const matched = QR_STANDEE_TEMPLATES.find((t) => t.id === tplParam);
        if (matched) {
          setConfig((prev) => ({
            ...prev,
            templateId: matched.id,
            headline: matched.defaultHeadline,
            subline: matched.defaultSubline,
            themeId: matched.defaultTheme,
          }));
        }
        setIsExpanded(true);
        window.setTimeout(() => {
          containerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 120);
      } catch {
        // Ignore malformed query strings
      }
    };
    checkDeepLink();
    window.addEventListener("popstate", checkDeepLink);
    return () => window.removeEventListener("popstate", checkDeepLink);
  }, []);

  useEffect(() => {
    if (!expanded || !previewCanvasRef.current) return;
    let active = true;
    const timer = window.setTimeout(() => {
      if (!active || !previewCanvasRef.current) return;
      renderQrStandeeCanvas(previewCanvasRef.current, config, 444, 630).catch(() => {
        // Keep previous frame on transient error
      });
    }, 90);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [expanded, config]);

  const updateField = <K extends keyof QrStandeeConfig>(
    key: K,
    value: QrStandeeConfig[K]
  ) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleSavePreset = () => {
    const baseName = config.businessName.trim() || "Standee";
    const typeLabel =
      config.templateId === "wifi_guest"
        ? "Wi-Fi"
        : config.templateId === "whatsapp_order"
          ? "WhatsApp"
          : "UPI";
    const label = `${baseName.slice(0, 20)} (${typeLabel})`;
    const nextItem: SavedStandeePreset = {
      id: `stk-${Date.now()}`,
      label,
      savedAt: new Date().toLocaleDateString(),
      config: { ...config },
    };
    setSavedPresets((prev) => [nextItem, ...prev.filter((p) => p.label !== label)].slice(0, MAX_SAVED_STANDEES));
    showToast(`Saved standee template "${label}" locally!`);
  };

  const handleDeletePreset = (id: string) => {
    setSavedPresets((prev) => prev.filter((p) => p.id !== id));
    showToast("Removed saved standee template.");
  };

  const handleSelectTemplate = (templateId: QrStandeeTemplateId) => {
    const meta = QR_STANDEE_TEMPLATES.find((t) => t.id === templateId);
    if (!meta) return;
    setConfig((prev) => ({
      ...prev,
      templateId,
      headline: meta.defaultHeadline,
      subline: meta.defaultSubline,
      themeId: meta.defaultTheme,
    }));
  };

  const handleImportCurrentInput = () => {
    const parsed = parseExistingPayloadIntoStandee(currentInput, config);
    if (!parsed) {
      showToast("Tip: Enter a UPI link, Wi-Fi string, or WhatsApp link in Step 1 first.");
      return;
    }
    setConfig((prev) => ({ ...prev, ...parsed }));
    showToast("Imported active QR details into standee preview!");
  };

  const handleDownloadPng = async () => {
    setIsExportingPng(true);
    try {
      await downloadQrStandeePng(config);
      showToast("Downloaded high-DPI QR Standee PNG!");
    } catch {
      showToast("Could not export standee PNG. Please retry.");
    } finally {
      setIsExportingPng(false);
    }
  };

  const handleDownloadPdf = async () => {
    setIsExportingPdf(true);
    try {
      await exportQrStandeePdf(config);
      const label =
        config.paperFormat === "tent_a4"
          ? "A4 foldable table tent PDF"
          : `${config.paperFormat.toUpperCase()} standee PDF`;
      showToast(`Downloaded print-ready ${label}!`);
    } catch {
      showToast("Could not export standee PDF. Please retry.");
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleDownloadSvg = async () => {
    setIsExportingSvg(true);
    try {
      const svgMarkup = await buildQrStandeeSvg(config);
      const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `barcoder-standee-${config.templateId}.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast("Downloaded vector QR Standee SVG!");
    } catch {
      showToast("Could not export standee SVG. Please retry.");
    } finally {
      setIsExportingSvg(false);
    }
  };

  const handleLoadIntoStudio = () => {
    const payload = buildStandeeQrPayload(config);
    onApplyPayload(payload);
    showToast("Standee QR payload loaded into main studio!");
  };

  const inputClass = `w-full min-w-0 px-3 py-2.5 rounded-xl border text-xs outline-none transition-colors min-h-[44px] ${
    isDarkMode
      ? "bg-slate-900 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-blue-500"
      : "bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
  }`;

  const labelClass = `block text-[10px] font-bold uppercase tracking-wider mb-1 ${
    isDarkMode ? "text-slate-300" : "text-slate-600"
  }`;

  const canImportCurrent = /^(upi:\/\/pay\?|WIFI:|https?:\/\/wa\.me\/)/i.test(
    currentInput.trim()
  );

  return (
    <div
      ref={containerRef}
      className={`rounded-2xl border transition-colors ${
        isDarkMode
          ? "bg-slate-900/70 border-slate-700/80"
          : "bg-slate-50/90 border-slate-200"
      }`}
    >
      {!embeddedInTab && (
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="w-full min-h-[52px] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center shrink-0">
              <QrCode className="w-4 h-4 text-blue-500" />
            </span>
            <div className="min-w-0">
              <div
                className={`text-xs font-extrabold uppercase tracking-wider truncate ${
                  isDarkMode ? "text-white" : "text-slate-900"
                }`}
              >
                Printable QR Standee Builder
              </div>
              <p
                className={`text-[11px] truncate ${
                  isDarkMode ? "text-slate-400" : "text-slate-600"
                }`}
              >
                UPI Payment • Guest Wi-Fi • WhatsApp Order (A5 / A4 / Foldable Tent PDF)
              </p>
            </div>
          </div>
          <span
            className={`p-1.5 rounded-lg shrink-0 ${
              isDarkMode ? "text-slate-300 bg-slate-800" : "text-slate-600 bg-slate-200/70"
            }`}
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>
      )}

      {expanded && (
        <div
          className={`px-3.5 sm:px-4 pb-4 pt-3 space-y-4 ${
            !embeddedInTab
              ? isDarkMode
                ? "border-t border-slate-800"
                : "border-t border-slate-200"
              : ""
          }`}
        >
          {/* Template Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {QR_STANDEE_TEMPLATES.map((tpl) => {
              const active = config.templateId === tpl.id;
              const Icon =
                tpl.id === "wifi_guest"
                  ? Wifi
                  : tpl.id === "whatsapp_order"
                    ? MessageCircle
                    : IndianRupee;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleSelectTemplate(tpl.id)}
                  className={`min-h-[52px] p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5 min-w-0 ${
                    active
                      ? "bg-blue-600 text-white border-blue-500 shadow-sm"
                      : isDarkMode
                        ? "bg-slate-950/60 border-slate-700/80 text-slate-200 hover:border-slate-500"
                        : "bg-white border-slate-200 text-slate-800 hover:border-slate-400"
                  }`}
                >
                  <Icon className="w-4 h-4 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold leading-tight truncate">{tpl.label}</div>
                    <div
                      className={`text-[10px] leading-tight mt-0.5 truncate ${
                        active
                          ? "text-blue-100"
                          : isDarkMode
                            ? "text-slate-400"
                            : "text-slate-500"
                      }`}
                    >
                      {tpl.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Left Controls */}
            <div className="lg:col-span-7 space-y-3 min-w-0">
              {/* Quick Actions Row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {canImportCurrent && (
                    <button
                      type="button"
                      onClick={handleImportCurrentInput}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-emerald-600/15 hover:bg-emerald-600/25 border border-emerald-500/30 text-emerald-500 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Import from Step 1
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleLoadIntoStudio}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                      isDarkMode
                        ? "bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200"
                        : "bg-white hover:bg-slate-100 border-slate-300 text-slate-700"
                    }`}
                  >
                    Sync to Main QR
                  </button>
                  <button
                    type="button"
                    onClick={handleSavePreset}
                    className="min-h-[38px] px-3 py-1.5 rounded-lg bg-blue-600/15 hover:bg-blue-600/25 border border-blue-500/30 text-blue-500 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    Save Standee
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setConfig(DEFAULT_QR_STANDEE_CONFIG)}
                  className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                    isDarkMode
                      ? "text-slate-400 hover:text-white hover:bg-slate-800"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-200/70"
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>

              {savedPresets.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider mr-1 ${
                      isDarkMode ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    Saved:
                  </span>
                  {savedPresets.map((preset) => (
                    <div
                      key={preset.id}
                      className={`inline-flex items-center rounded-lg border text-[11px] font-bold overflow-hidden ${
                        isDarkMode
                          ? "bg-slate-950 border-slate-700 text-slate-200"
                          : "bg-white border-slate-300 text-slate-700"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setConfig({ ...preset.config });
                          showToast(`Loaded "${preset.label}"!`);
                        }}
                        className="px-2.5 py-1.5 min-h-[34px] hover:bg-blue-600/10 cursor-pointer transition-colors"
                      >
                        {preset.label}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePreset(preset.id)}
                        aria-label={`Delete ${preset.label}`}
                        className={`px-1.5 py-1.5 min-h-[34px] border-l cursor-pointer transition-colors ${
                          isDarkMode
                            ? "border-slate-800 text-slate-400 hover:text-rose-400"
                            : "border-slate-200 text-slate-400 hover:text-rose-600"
                        }`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="standee-biz-name" className={labelClass}>
                    Store / Business Name
                  </label>
                  <input
                    id="standee-biz-name"
                    type="text"
                    value={config.businessName}
                    onChange={(e) => updateField("businessName", e.target.value)}
                    placeholder="Sharma General Store"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="standee-headline" className={labelClass}>
                    Headline
                  </label>
                  <input
                    id="standee-headline"
                    type="text"
                    value={config.headline}
                    onChange={(e) => updateField("headline", e.target.value)}
                    placeholder="SCAN & PAY HERE"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Template-Specific Fields */}
              {config.templateId === "upi_counter" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="standee-upi-id" className={labelClass}>
                      UPI ID (VPA)
                    </label>
                    <input
                      id="standee-upi-id"
                      type="text"
                      value={config.upiId}
                      onChange={(e) => updateField("upiId", e.target.value)}
                      placeholder="shopname@okaxis"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="standee-upi-amount" className={labelClass}>
                      Fixed Amount ₹ (Optional)
                    </label>
                    <input
                      id="standee-upi-amount"
                      type="number"
                      min="0"
                      step="0.01"
                      value={config.upiAmount}
                      onChange={(e) => updateField("upiAmount", e.target.value)}
                      placeholder="Leave blank for any amount"
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              {config.templateId === "wifi_guest" && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="standee-wifi-ssid" className={labelClass}>
                      Wi-Fi Name (SSID)
                    </label>
                    <input
                      id="standee-wifi-ssid"
                      type="text"
                      value={config.wifiSsid}
                      onChange={(e) => updateField("wifiSsid", e.target.value)}
                      placeholder="Cafe_Guest_5G"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="standee-wifi-pass" className={labelClass}>
                      Password
                    </label>
                    <input
                      id="standee-wifi-pass"
                      type="text"
                      disabled={config.wifiEncryption === "nopass"}
                      value={config.wifiPassword}
                      onChange={(e) => updateField("wifiPassword", e.target.value)}
                      placeholder="Welcome@2026"
                      className={`${inputClass} disabled:opacity-50`}
                    />
                  </div>
                  <div>
                    <label htmlFor="standee-wifi-enc" className={labelClass}>
                      Security
                    </label>
                    <select
                      id="standee-wifi-enc"
                      value={config.wifiEncryption}
                      onChange={(e) =>
                        updateField("wifiEncryption", e.target.value as WifiEncryptionType)
                      }
                      className={inputClass}
                    >
                      <option value="WPA">WPA / WPA2 / WPA3</option>
                      <option value="WEP">WEP</option>
                      <option value="nopass">Open (No Password)</option>
                    </select>
                  </div>
                </div>
              )}

              {config.templateId === "whatsapp_order" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="standee-wa-phone" className={labelClass}>
                      WhatsApp Phone (with Country Code)
                    </label>
                    <input
                      id="standee-wa-phone"
                      type="tel"
                      value={config.whatsappPhone}
                      onChange={(e) => updateField("whatsappPhone", e.target.value)}
                      placeholder="+919876543210"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="standee-wa-msg" className={labelClass}>
                      Pre-filled Message
                    </label>
                    <input
                      id="standee-wa-msg"
                      type="text"
                      value={config.whatsappMessage}
                      onChange={(e) => updateField("whatsappMessage", e.target.value)}
                      placeholder="Hello, I want to place an order."
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="standee-subline" className={labelClass}>
                  Footer Note
                </label>
                <input
                  id="standee-subline"
                  type="text"
                  value={config.subline}
                  onChange={(e) => updateField("subline", e.target.value)}
                  className={inputClass}
                />
              </div>

              {/* Theme & Paper Size Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <span className={labelClass}>Color Theme</span>
                  <div className="flex flex-wrap items-center gap-2">
                    {QR_STANDEE_THEMES.map((theme) => {
                      const active = config.themeId === theme.id;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => updateField("themeId", theme.id)}
                          aria-label={theme.label}
                          title={theme.label}
                          className={`min-h-[40px] px-2.5 rounded-xl border flex items-center gap-1.5 text-[11px] font-bold cursor-pointer transition-all ${
                            active
                              ? isDarkMode
                                ? "border-white bg-slate-800 text-white"
                                : "border-slate-900 bg-slate-200 text-slate-900"
                              : isDarkMode
                                ? "border-slate-700 bg-slate-900 text-slate-300"
                                : "border-slate-200 bg-white text-slate-600"
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/40"
                            style={{ backgroundColor: theme.swatch }}
                          />
                          <span>{theme.label.split(" ")[0]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className={labelClass}>Print Format</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {QR_STANDEE_PAPER_FORMATS.map((fmt) => {
                      const active = config.paperFormat === fmt.id;
                      return (
                        <button
                          key={fmt.id}
                          type="button"
                          onClick={() => updateField("paperFormat", fmt.id)}
                          className={`min-h-[44px] px-1.5 py-1.5 rounded-xl border text-center cursor-pointer transition-colors ${
                            active
                              ? "bg-blue-600 border-blue-500 text-white"
                              : isDarkMode
                                ? "bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500"
                                : "bg-white border-slate-200 text-slate-700 hover:border-slate-400"
                          }`}
                        >
                          <div className="text-[10px] font-bold leading-tight">{fmt.label}</div>
                          <div
                            className={`text-[9px] leading-tight mt-0.5 ${
                              active ? "text-blue-100" : "text-slate-400"
                            }`}
                          >
                            {fmt.sizeNote}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <label
                className={`inline-flex items-center gap-2 text-xs font-medium cursor-pointer select-none pt-1 ${
                  isDarkMode ? "text-slate-300" : "text-slate-700"
                }`}
              >
                <input
                  type="checkbox"
                  checked={config.showCropMarks}
                  onChange={(e) => updateField("showCropMarks", e.target.checked)}
                  className="w-4 h-4 rounded accent-blue-600"
                />
                <span>Include dashed scissor cut border</span>
              </label>
            </div>

            {/* Right Live Preview & Exports */}
            <div className="lg:col-span-5 flex flex-col items-center gap-3 min-w-0">
              <div
                className={`w-full max-w-[260px] rounded-xl p-2 border shadow-sm ${
                  isDarkMode
                    ? "bg-slate-950 border-slate-700"
                    : "bg-white border-slate-200"
                }`}
              >
                <canvas
                  ref={previewCanvasRef}
                  className="w-full h-auto rounded-lg block"
                  aria-label="Live printable QR standee preview"
                />
              </div>

              <div className="w-full max-w-[260px] grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={isExportingPdf}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <FileText className="w-4 h-4" />
                  <span>
                    {isExportingPdf
                      ? "Generating PDF..."
                      : `Download ${
                          config.paperFormat === "tent_a4"
                            ? "A4 Tent PDF"
                            : `${config.paperFormat.toUpperCase()} PDF`
                        }`}
                  </span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    disabled={isExportingPng}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60 ${
                      isDarkMode
                        ? "bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-100"
                        : "bg-white hover:bg-slate-100 border-slate-300 text-slate-800"
                    }`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isExportingPng ? "..." : "PNG"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadSvg}
                    disabled={isExportingSvg}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60 ${
                      isDarkMode
                        ? "bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-100"
                        : "bg-white hover:bg-slate-100 border-slate-300 text-slate-800"
                    }`}
                  >
                    <FileCode2 className="w-3.5 h-3.5" />
                    <span>{isExportingSvg ? "..." : "SVG"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
