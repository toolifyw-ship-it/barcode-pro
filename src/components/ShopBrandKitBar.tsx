import React, { useState } from "react";
import { Check, ChevronDown, ChevronUp, RotateCcw, Store } from "lucide-react";
import { RETAIL_CURRENCY_OPTIONS, type RetailStickerCurrency } from "../lib/retailSticker";
import { SPECIALTY_MINI_PRESETS, type SpecialtyMiniTemplateId } from "../lib/specialtyMiniLabels";
import { THERMAL_ROLL_PRESETS, type ThermalRollPresetId } from "../lib/thermalRollLabel";
import {
  applyBrandKitToAllBuilders,
  clearShopBrandKit,
  loadShopBrandKit,
  type ShopBrandKit,
} from "../lib/shopBrandKit";

interface ShopBrandKitBarProps {
  isDarkMode: boolean;
  onApplyToRetailSticker: (kit: ShopBrandKit) => void;
  showToast: (msg: string) => void;
}

export const ShopBrandKitBar: React.FC<ShopBrandKitBarProps> = ({
  isDarkMode,
  onApplyToRetailSticker,
  showToast,
}) => {
  const [kit, setKit] = useState<ShopBrandKit>(() => loadShopBrandKit());
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [justApplied, setJustApplied] = useState<boolean>(false);

  const handleSaveAndApply = () => {
    const saved = applyBrandKitToAllBuilders(kit);
    setKit(saved);
    onApplyToRetailSticker(saved);
    setJustApplied(true);
    window.setTimeout(() => setJustApplied(false), 1800);
    showToast(
      saved.shopName
        ? `Shop Brand Kit ("${saved.shopName}") applied across all builders!`
        : "Shop Brand Kit defaults applied across all builders!"
    );
  };

  const handleReset = () => {
    const cleared = clearShopBrandKit();
    setKit(cleared);
    showToast("Cleared saved Shop Brand Kit.");
  };

  const inputClass = `w-full min-w-0 min-h-[38px] px-2.5 py-1.5 rounded-lg border text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500 ${
    isDarkMode
      ? "bg-slate-950 border-slate-700 text-white placeholder:text-slate-500"
      : "bg-white border-slate-300 text-slate-900 placeholder:text-slate-400"
  }`;

  const labelClass = `block text-[10px] font-bold uppercase tracking-wider mb-1 ${
    isDarkMode ? "text-slate-400" : "text-slate-600"
  }`;

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className={`min-h-[32px] px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
            kit.enabled && kit.shopName
              ? isDarkMode
                ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/20"
                : "bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100"
              : isDarkMode
                ? "bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800"
                : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
          }`}
          title="Save your store name, currency, and label roll defaults to auto-fill all builders"
        >
          <Store className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate max-w-[170px]">
            {kit.enabled && kit.shopName ? `Shop Kit: ${kit.shopName}` : "Shop Brand Kit"}
          </span>
          {isOpen ? (
            <ChevronUp className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 shrink-0" />
          )}
        </button>
      </div>

      {isOpen && (
        <div
          className={`mt-2.5 rounded-xl border p-3 space-y-3 animate-fade-in ${
            isDarkMode ? "bg-slate-950/85 border-slate-700" : "bg-white border-slate-200 shadow-xs"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div
                className={`text-xs font-extrabold uppercase tracking-wider ${
                  isDarkMode ? "text-white" : "text-slate-900"
                }`}
              >
                Saved Shop Brand Kit (Auto-Fills All Builders)
              </div>
              <p className={`text-[11px] ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                Set once to pre-fill Retail MRP, Thermal Roll, Mini Tags, CSV Batch, QR Standee &amp; Shipping Return headers.
              </p>
            </div>
            {kit.enabled && (
              <button
                type="button"
                onClick={handleReset}
                className={`min-h-[30px] px-2 py-1 rounded-lg border text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                  isDarkMode
                    ? "bg-slate-900 border-slate-700 text-rose-300 hover:bg-slate-800"
                    : "bg-slate-50 border-slate-300 text-rose-700 hover:bg-rose-50"
                }`}
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear Kit</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div>
              <label htmlFor="kitShopName" className={labelClass}>
                Shop / Business Name
              </label>
              <input
                id="kitShopName"
                type="text"
                maxLength={36}
                placeholder="e.g. STAR BAZAAR"
                value={kit.shopName}
                onChange={(e) => setKit((prev) => ({ ...prev, shopName: e.target.value }))}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="kitCurrency" className={labelClass}>
                Default Currency
              </label>
              <select
                id="kitCurrency"
                value={kit.currency}
                onChange={(e) =>
                  setKit((prev) => ({
                    ...prev,
                    currency: e.target.value as RetailStickerCurrency,
                  }))
                }
                className={inputClass}
              >
                {RETAIL_CURRENCY_OPTIONS.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="kitThermalPreset" className={labelClass}>
                Default Thermal Roll
              </label>
              <select
                id="kitThermalPreset"
                value={kit.preferredThermalPreset}
                onChange={(e) =>
                  setKit((prev) => ({
                    ...prev,
                    preferredThermalPreset: e.target.value as Exclude<
                      ThermalRollPresetId,
                      "custom"
                    >,
                  }))
                }
                className={inputClass}
              >
                {THERMAL_ROLL_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label} ({p.sublabel})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="kitMiniPreset" className={labelClass}>
                Default Mini Tag
              </label>
              <select
                id="kitMiniPreset"
                value={kit.preferredMiniPreset}
                onChange={(e) =>
                  setKit((prev) => ({
                    ...prev,
                    preferredMiniPreset: e.target.value as SpecialtyMiniTemplateId,
                  }))
                }
                className={inputClass}
              >
                {SPECIALTY_MINI_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label} ({p.widthMm}×{p.heightMm}mm)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
            <label
              className={`inline-flex items-center gap-2 text-xs font-medium cursor-pointer select-none ${
                isDarkMode ? "text-slate-300" : "text-slate-700"
              }`}
            >
              <input
                type="checkbox"
                checked={kit.includeTaxText}
                onChange={(e) =>
                  setKit((prev) => ({ ...prev, includeTaxText: e.target.checked }))
                }
                className="w-4 h-4 rounded accent-emerald-600"
              />
              <span>Include &ldquo;Incl. of all taxes&rdquo; by default on MRP labels</span>
            </label>

            <button
              type="button"
              onClick={handleSaveAndApply}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Check className="w-4 h-4 shrink-0" />
              <span>
                {justApplied ? "Applied to All Builders!" : "Save & Apply to All Builders"}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
