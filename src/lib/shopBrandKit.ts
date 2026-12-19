import type { RetailStickerCurrency } from "./retailSticker";
import type { SpecialtyMiniTemplateId } from "./specialtyMiniLabels";
import type { ThermalRollPresetId } from "./thermalRollLabel";

export const SHOP_BRAND_KIT_STORAGE_KEY = "barcoderpro_shop_brand_kit_v1";
export const BARCODER_BRAND_KIT_EVENT = "barcoder-brand-kit-updated";

export interface ShopBrandKit {
  enabled: boolean;
  shopName: string;
  currency: RetailStickerCurrency;
  includeTaxText: boolean;
  preferredThermalPreset: Exclude<ThermalRollPresetId, "custom">;
  preferredMiniPreset: SpecialtyMiniTemplateId;
  defaultTagFooter: string;
}

export const DEFAULT_SHOP_BRAND_KIT: ShopBrandKit = {
  enabled: false,
  shopName: "",
  currency: "INR",
  includeTaxText: true,
  preferredThermalPreset: "50x25",
  preferredMiniPreset: "jewelry_tag",
  defaultTagFooter: "",
};

export function getCurrencyPrefixSymbol(currency: RetailStickerCurrency): string {
  switch (currency) {
    case "USD":
      return "$";
    case "EUR":
      return "€";
    case "GBP":
      return "£";
    case "INR":
    default:
      return "Rs. ";
  }
}

export function loadShopBrandKit(): ShopBrandKit {
  if (typeof window === "undefined") return DEFAULT_SHOP_BRAND_KIT;
  try {
    const raw = localStorage.getItem(SHOP_BRAND_KIT_STORAGE_KEY);
    if (!raw) return DEFAULT_SHOP_BRAND_KIT;
    const parsed = JSON.parse(raw) as Partial<ShopBrandKit>;
    return {
      ...DEFAULT_SHOP_BRAND_KIT,
      ...parsed,
      shopName: typeof parsed.shopName === "string" ? parsed.shopName.slice(0, 36) : "",
      defaultTagFooter:
        typeof parsed.defaultTagFooter === "string"
          ? parsed.defaultTagFooter.slice(0, 48)
          : "",
    };
  } catch {
    return DEFAULT_SHOP_BRAND_KIT;
  }
}

export function saveShopBrandKit(kit: ShopBrandKit): ShopBrandKit {
  const sanitized: ShopBrandKit = {
    ...DEFAULT_SHOP_BRAND_KIT,
    ...kit,
    shopName: kit.shopName.trim().slice(0, 36),
    defaultTagFooter: kit.defaultTagFooter.trim().slice(0, 48),
  };
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(SHOP_BRAND_KIT_STORAGE_KEY, JSON.stringify(sanitized));
    } catch {
      // Ignore storage quota or private mode errors
    }
  }
  return sanitized;
}

export function broadcastBrandKitUpdate(kit: ShopBrandKit): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent<ShopBrandKit>(BARCODER_BRAND_KIT_EVENT, { detail: kit }));
  } catch {
    // Ignore event dispatch failure in older environments
  }
}

export function clearShopBrandKit(): ShopBrandKit {
  const reset = { ...DEFAULT_SHOP_BRAND_KIT };
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem(SHOP_BRAND_KIT_STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
    broadcastBrandKitUpdate(reset);
  }
  return reset;
}

/**
 * Propagates saved Shop Brand Kit defaults into stored drafts for builders that may not
 * currently be mounted, then broadcasts a live CustomEvent for active components.
 */
export function applyBrandKitToAllBuilders(rawKit: ShopBrandKit): ShopBrandKit {
  const kit = saveShopBrandKit({ ...rawKit, enabled: true });

  if (typeof window !== "undefined") {
    const cleanShop = kit.shopName;

    // 1. Mini Tags Draft
    try {
      const miniKey = "barcoderpro_mini_tag_draft_v1";
      const existing = JSON.parse(localStorage.getItem(miniKey) || "{}") as Record<string, unknown>;
      localStorage.setItem(
        miniKey,
        JSON.stringify({
          ...existing,
          ...(cleanShop ? { storeName: cleanShop } : {}),
          templateId: kit.preferredMiniPreset,
        })
      );
    } catch {}

    // 2. CSV Batch Draft
    try {
      const csvKey = "barcoderpro_csv_mrp_draft_v1";
      const existing = JSON.parse(localStorage.getItem(csvKey) || "{}") as Record<string, unknown>;
      localStorage.setItem(
        csvKey,
        JSON.stringify({
          ...existing,
          ...(cleanShop ? { storeName: cleanShop } : {}),
          currency: kit.currency,
          includeTaxText: kit.includeTaxText,
        })
      );
    } catch {}

    // 3. QR Standee Draft
    if (cleanShop) {
      try {
        const standeeKey = "barcoderpro_qr_standee_draft_v1";
        const existing = JSON.parse(localStorage.getItem(standeeKey) || "{}") as Record<
          string,
          unknown
        >;
        localStorage.setItem(
          standeeKey,
          JSON.stringify({
            ...existing,
            businessName: cleanShop,
          })
        );
      } catch {}

      // 4. 4x6 Shipping Return Sender Name
      try {
        const shippingKey = "barcoderpro_shipping_label_v1";
        const existing = JSON.parse(localStorage.getItem(shippingKey) || "{}") as Record<
          string,
          unknown
        >;
        localStorage.setItem(
          shippingKey,
          JSON.stringify({
            ...existing,
            fromName: cleanShop,
          })
        );
      } catch {}
    }

    // 5. Thermal Roll Preset Size
    try {
      const thermalKey = "barcoderpro_thermal_roll_v1";
      const existing = JSON.parse(localStorage.getItem(thermalKey) || "{}") as Record<
        string,
        unknown
      >;
      const presetSizeMap: Record<
        Exclude<ThermalRollPresetId, "custom">,
        { w: number; h: number }
      > = {
        "50x25": { w: 50, h: 25 },
        "38x25": { w: 38, h: 25 },
        "40x30": { w: 40, h: 30 },
        "50x38": { w: 50, h: 38 },
        "75x50": { w: 75, h: 50 },
        "100x50": { w: 100, h: 50 },
        "100x150": { w: 100, h: 150 },
      };
      const dims = presetSizeMap[kit.preferredThermalPreset];
      localStorage.setItem(
        thermalKey,
        JSON.stringify({
          ...existing,
          presetId: kit.preferredThermalPreset,
          ...(dims ? { widthMm: dims.w, heightMm: dims.h } : {}),
        })
      );
    } catch {}

    broadcastBrandKitUpdate(kit);
  }

  return kit;
}
