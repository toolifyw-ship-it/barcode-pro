import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileText,
  RotateCcw,
  Truck,
} from "lucide-react";
import {
  buildShippingLabelZpl,
  DEFAULT_SHIPPING_LABEL_CONFIG,
  downloadShippingLabelPng,
  exportShippingLabelPdf,
  renderShippingLabelCanvas,
  type ShippingLabelConfig,
} from "../lib/shippingLabel";
import {
  BARCODER_BRAND_KIT_EVENT,
  loadShopBrandKit,
  type ShopBrandKit,
} from "../lib/shopBrandKit";

const SHIPPING_DRAFT_KEY = "barcoderpro_shipping_label_v1";

function loadShippingDraft(): ShippingLabelConfig {
  if (typeof window === "undefined") return DEFAULT_SHIPPING_LABEL_CONFIG;
  try {
    const raw = localStorage.getItem(SHIPPING_DRAFT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ShippingLabelConfig>;
      return { ...DEFAULT_SHIPPING_LABEL_CONFIG, ...parsed };
    }
    const kit = loadShopBrandKit();
    if (kit.enabled && kit.shopName) {
      return { ...DEFAULT_SHIPPING_LABEL_CONFIG, fromName: kit.shopName };
    }
    return DEFAULT_SHIPPING_LABEL_CONFIG;
  } catch {
    return DEFAULT_SHIPPING_LABEL_CONFIG;
  }
}

interface ShippingLabelDrawerProps {
  isDarkMode: boolean;
  onSyncTrackingCode: (awb: string) => void;
  showToast: (msg: string) => void;
  embeddedInTab?: boolean;
}

export const ShippingLabelDrawer: React.FC<ShippingLabelDrawerProps> = ({
  isDarkMode,
  onSyncTrackingCode,
  showToast,
  embeddedInTab = false,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const expanded = embeddedInTab ? true : isExpanded;
  const [config, setConfig] = useState<ShippingLabelConfig>(() => loadShippingDraft());
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [isExportingPng, setIsExportingPng] = useState<boolean>(false);
  const [copiedZpl, setCopiedZpl] = useState<boolean>(false);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(SHIPPING_DRAFT_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota or private mode errors
    }
  }, [config]);

  useEffect(() => {
    const onKitUpdate = (e: Event) => {
      const kit = (e as CustomEvent<ShopBrandKit>).detail;
      if (!kit || !kit.enabled || !kit.shopName) return;
      setConfig((prev) => ({
        ...prev,
        fromName: kit.shopName,
      }));
    };
    window.addEventListener(BARCODER_BRAND_KIT_EVENT, onKitUpdate);
    return () => window.removeEventListener(BARCODER_BRAND_KIT_EVENT, onKitUpdate);
  }, []);

  useEffect(() => {
    const checkDeepLink = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        if (params.get("drawer") !== "shipping") return;
        setIsExpanded(true);
        window.setTimeout(() => {
          containerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 120);
      } catch {
        // Ignore malformed URL query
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
      renderShippingLabelCanvas(previewCanvasRef.current, config, 400, 600).catch(() => {
        // Keep previous preview frame on transient error
      });
    }, 90);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [expanded, config]);

  const updateField = <K extends keyof ShippingLabelConfig>(
    key: K,
    value: ShippingLabelConfig[K]
  ) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleDownloadPdf = async () => {
    setIsExportingPdf(true);
    try {
      await exportShippingLabelPdf(config);
      showToast("Downloaded 4×6 inch (100×150 mm) shipping label PDF!");
    } catch {
      showToast("Could not export shipping PDF. Please retry.");
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleDownloadPng = async () => {
    setIsExportingPng(true);
    try {
      await downloadShippingLabelPng(config);
      showToast("Downloaded 4×6 thermal shipping label PNG!");
    } catch {
      showToast("Could not export shipping PNG. Please retry.");
    } finally {
      setIsExportingPng(false);
    }
  };

  const handleCopyZpl = async () => {
    try {
      await navigator.clipboard.writeText(buildShippingLabelZpl(config));
      setCopiedZpl(true);
      showToast("Copied 203 DPI Zebra ZPL II 4×6 shipping script!");
      window.setTimeout(() => setCopiedZpl(false), 1800);
    } catch {
      showToast("Could not access clipboard.");
    }
  };

  const inputClass = `w-full min-w-0 px-3 py-2 rounded-xl border text-xs outline-none transition-colors min-h-[44px] ${
    isDarkMode
      ? "bg-slate-900 border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-blue-500"
      : "bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-blue-600"
  }`;

  const labelClass = `block text-[10px] font-bold uppercase tracking-wider mb-1 ${
    isDarkMode ? "text-slate-300" : "text-slate-600"
  }`;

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
            <span className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
              <Truck className="w-4 h-4 text-amber-500" />
            </span>
            <div className="min-w-0">
              <div
                className={`text-xs font-extrabold uppercase tracking-wider truncate ${
                  isDarkMode ? "text-white" : "text-slate-900"
                }`}
              >
                4×6 Shipping &amp; Courier Label Builder
              </div>
              <p
                className={`text-[11px] truncate ${
                  isDarkMode ? "text-slate-400" : "text-slate-600"
                }`}
              >
                100×150 mm thermal PDF • COD/Prepaid • From/To • AWB barcode &amp; ZPL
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
          {/* Top toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => updateField("paymentMode", "PREPAID")}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs font-extrabold cursor-pointer transition-colors ${
                  config.paymentMode === "PREPAID"
                    ? "bg-blue-600 border-blue-500 text-white"
                    : isDarkMode
                      ? "bg-slate-900 border-slate-700 text-slate-300"
                      : "bg-white border-slate-300 text-slate-700"
                }`}
              >
                PREPAID
              </button>
              <button
                type="button"
                onClick={() => updateField("paymentMode", "COD")}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs font-extrabold cursor-pointer transition-colors ${
                  config.paymentMode === "COD"
                    ? "bg-slate-950 border-amber-400 text-amber-300"
                    : isDarkMode
                      ? "bg-slate-900 border-slate-700 text-slate-300"
                      : "bg-white border-slate-300 text-slate-700"
                }`}
              >
                COD (Cash on Delivery)
              </button>
              <button
                type="button"
                onClick={() => {
                  const awb = config.trackingNumber.trim();
                  if (!awb) return;
                  onSyncTrackingCode(awb);
                  showToast("Synced AWB tracking number to main studio!");
                }}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer transition-colors ${
                  isDarkMode
                    ? "bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200"
                    : "bg-white hover:bg-slate-100 border-slate-300 text-slate-700"
                }`}
              >
                Sync AWB to Studio
              </button>
            </div>

            <button
              type="button"
              onClick={() => setConfig(DEFAULT_SHIPPING_LABEL_CONFIG)}
              className={`min-h-[40px] px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                isDarkMode
                  ? "text-slate-400 hover:text-white hover:bg-slate-800"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-200/70"
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Form Controls */}
            <div className="lg:col-span-7 space-y-3 min-w-0">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label htmlFor="ship-carrier" className={labelClass}>
                    Courier / Carrier
                  </label>
                  <input
                    id="ship-carrier"
                    type="text"
                    value={config.carrierName}
                    onChange={(e) => updateField("carrierName", e.target.value)}
                    placeholder="EXPRESS COURIER"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="ship-awb" className={labelClass}>
                    Tracking / AWB #
                  </label>
                  <input
                    id="ship-awb"
                    type="text"
                    value={config.trackingNumber}
                    onChange={(e) => updateField("trackingNumber", e.target.value)}
                    placeholder="AWB20261219001"
                    className={`${inputClass} font-mono`}
                  />
                </div>
                {config.paymentMode === "COD" ? (
                  <div>
                    <label htmlFor="ship-cod-amt" className={labelClass}>
                      COD Collect ₹
                    </label>
                    <input
                      id="ship-cod-amt"
                      type="text"
                      value={config.codAmount}
                      onChange={(e) => updateField("codAmount", e.target.value)}
                      placeholder="1499.00"
                      className={inputClass}
                    />
                  </div>
                ) : (
                  <div>
                    <label htmlFor="ship-order-id" className={labelClass}>
                      Order ID
                    </label>
                    <input
                      id="ship-order-id"
                      type="text"
                      value={config.orderId}
                      onChange={(e) => updateField("orderId", e.target.value)}
                      placeholder="ORD-10482"
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {config.paymentMode === "COD" && (
                  <div>
                    <label htmlFor="ship-order-id-cod" className={labelClass}>
                      Order ID
                    </label>
                    <input
                      id="ship-order-id-cod"
                      type="text"
                      value={config.orderId}
                      onChange={(e) => updateField("orderId", e.target.value)}
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                )}
                <div>
                  <label htmlFor="ship-weight" className={labelClass}>
                    Weight
                  </label>
                  <input
                    id="ship-weight"
                    type="text"
                    value={config.weight}
                    onChange={(e) => updateField("weight", e.target.value)}
                    placeholder="0.5 kg"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="ship-dims" className={labelClass}>
                    Dimensions
                  </label>
                  <input
                    id="ship-dims"
                    type="text"
                    value={config.dimensions}
                    onChange={(e) => updateField("dimensions", e.target.value)}
                    placeholder="20x15x10 cm"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="ship-date" className={labelClass}>
                    Ship Date
                  </label>
                  <input
                    id="ship-date"
                    type="date"
                    value={config.shipDate}
                    onChange={(e) => updateField("shipDate", e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="ship-pkg" className={labelClass}>
                    Box Count
                  </label>
                  <input
                    id="ship-pkg"
                    type="text"
                    value={config.packageCount}
                    onChange={(e) => updateField("packageCount", e.target.value)}
                    placeholder="1 of 1"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Ship To */}
              <div
                className={`p-3 rounded-xl border space-y-2.5 ${
                  isDarkMode ? "bg-slate-950/60 border-slate-800" : "bg-white border-slate-200"
                }`}
              >
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-blue-500">
                  Ship To (Customer)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    aria-label="Recipient name"
                    value={config.toName}
                    onChange={(e) => updateField("toName", e.target.value)}
                    placeholder="Customer Full Name"
                    className={inputClass}
                  />
                  <input
                    type="tel"
                    aria-label="Recipient phone"
                    value={config.toPhone}
                    onChange={(e) => updateField("toPhone", e.target.value)}
                    placeholder="Customer Phone"
                    className={inputClass}
                  />
                </div>
                <input
                  type="text"
                  aria-label="Recipient street address"
                  value={config.toAddress}
                  onChange={(e) => updateField("toAddress", e.target.value)}
                  placeholder="House / Flat, Street, Landmark"
                  className={inputClass}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    aria-label="Recipient city and state"
                    value={config.toCityState}
                    onChange={(e) => updateField("toCityState", e.target.value)}
                    placeholder="City, State"
                    className={inputClass}
                  />
                  <input
                    type="text"
                    aria-label="Recipient PIN or ZIP code"
                    value={config.toPostalCode}
                    onChange={(e) => updateField("toPostalCode", e.target.value)}
                    placeholder="PIN / ZIP Code"
                    className={`${inputClass} font-mono`}
                  />
                </div>
              </div>

              {/* Ship From */}
              <div
                className={`p-3 rounded-xl border space-y-2.5 ${
                  isDarkMode ? "bg-slate-950/60 border-slate-800" : "bg-white border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-500">
                    Ship From (Auto-Saved Locally)
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    aria-label="Sender store or warehouse name"
                    value={config.fromName}
                    onChange={(e) => updateField("fromName", e.target.value)}
                    placeholder="Your Store / Warehouse"
                    className={inputClass}
                  />
                  <input
                    type="tel"
                    aria-label="Sender phone"
                    value={config.fromPhone}
                    onChange={(e) => updateField("fromPhone", e.target.value)}
                    placeholder="Return Contact Phone"
                    className={inputClass}
                  />
                </div>
                <input
                  type="text"
                  aria-label="Sender return address"
                  value={config.fromAddress}
                  onChange={(e) => updateField("fromAddress", e.target.value)}
                  placeholder="Full Return Address & PIN"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                <div className="sm:col-span-8">
                  <label htmlFor="ship-contents" className={labelClass}>
                    Contents / Invoice Note
                  </label>
                  <input
                    id="ship-contents"
                    type="text"
                    value={config.contentsNote}
                    onChange={(e) => updateField("contentsNote", e.target.value)}
                    placeholder="Packaged Retail Goods"
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-4 pt-3">
                  <label
                    className={`inline-flex items-center gap-2 text-xs font-bold cursor-pointer select-none ${
                      isDarkMode ? "text-slate-200" : "text-slate-800"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={config.fragile}
                      onChange={(e) => updateField("fragile", e.target.checked)}
                      className="w-4 h-4 rounded accent-amber-500"
                    />
                    <span>FRAGILE Badge</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Right Live 4×6 Preview & Export Buttons */}
            <div className="lg:col-span-5 flex flex-col items-center gap-3 min-w-0">
              <div
                className={`w-full max-w-[270px] rounded-xl p-2 border shadow-sm ${
                  isDarkMode ? "bg-slate-950 border-slate-700" : "bg-white border-slate-200"
                }`}
              >
                <canvas
                  ref={previewCanvasRef}
                  className="w-full h-auto rounded-md block"
                  aria-label="Live 4x6 shipping label preview"
                />
              </div>

              <div className="w-full max-w-[270px] grid grid-cols-1 gap-2">
                <button
                  type="button"
                  disabled={isExportingPdf}
                  onClick={handleDownloadPdf}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <FileText className="w-4 h-4" />
                  <span>{isExportingPdf ? "Generating..." : "Download 4×6 PDF (100×150mm)"}</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={isExportingPng}
                    onClick={handleDownloadPng}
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
                    onClick={handleCopyZpl}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      isDarkMode
                        ? "bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-100"
                        : "bg-white hover:bg-slate-100 border-slate-300 text-slate-800"
                    }`}
                  >
                    {copiedZpl ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedZpl ? "Copied" : "ZPL II"}</span>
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
