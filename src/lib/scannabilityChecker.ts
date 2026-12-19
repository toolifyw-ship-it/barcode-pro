export type ScannabilityGrade = "A" | "B" | "C" | "FAIL";

export interface ScannabilityWarning {
  id: "red-bars" | "inverted" | "low-contrast" | "marginal-contrast" | "dark-bg" | "format-error";
  severity: "error" | "warning";
  title: string;
  detail: string;
}

export interface ScannabilityReport {
  grade: ScannabilityGrade;
  contrastRatio: number;
  laserContrastPct: number;
  isRedBarRisk: boolean;
  isInverted: boolean;
  isLowContrast: boolean;
  isDarkBackground: boolean;
  laserCompatible: boolean;
  cameraCompatible: boolean;
  needsColorFix: boolean;
  warnings: ScannabilityWarning[];
}

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export function parseHexColor(input: string, fallback: RgbColor): RgbColor {
  const raw = (input || "").trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(raw)) {
    return {
      r: parseInt(raw[0] + raw[0], 16),
      g: parseInt(raw[1] + raw[1], 16),
      b: parseInt(raw[2] + raw[2], 16),
    };
  }
  if (/^[0-9a-fA-F]{6}$/.test(raw)) {
    return {
      r: parseInt(raw.slice(0, 2), 16),
      g: parseInt(raw.slice(2, 4), 16),
      b: parseInt(raw.slice(4, 6), 16),
    };
  }
  return fallback;
}

function srgbToLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(rgb: RgbColor): number {
  return (
    0.2126 * srgbToLinear(rgb.r) +
    0.7152 * srgbToLinear(rgb.g) +
    0.0722 * srgbToLinear(rgb.b)
  );
}

/**
 * Evaluates barcode/QR print reliability across both smartphone cameras (full RGB)
 * and retail red-laser scanners (630–660 nm red-channel reflectance).
 */
export function evaluateBarcodeScannability(params: {
  foregroundColor: string;
  backgroundColor: string;
  formatError?: boolean;
  isQrCode?: boolean;
}): ScannabilityReport {
  const fg = parseHexColor(params.foregroundColor, { r: 0, g: 0, b: 0 });
  const bg = parseHexColor(params.backgroundColor, { r: 255, g: 255, b: 255 });

  const fgLum = getRelativeLuminance(fg);
  const bgLum = getRelativeLuminance(bg);

  const lighter = Math.max(fgLum, bgLum);
  const darker = Math.min(fgLum, bgLum);
  const contrastRatio = Math.round(((lighter + 0.05) / (darker + 0.05)) * 10) / 10;

  // Approximate 630–660 nm red-laser reflectance using linearized red channel
  const fgRedRefl = srgbToLinear(fg.r);
  const bgRedRefl = srgbToLinear(bg.r);
  const maxRed = Math.max(fgRedRefl, bgRedRefl, 0.001);
  const minRed = Math.min(fgRedRefl, bgRedRefl);
  const laserContrastPct = Math.round(((maxRed - minRed) / maxRed) * 100);

  const isInverted = fgLum > bgLum + 0.04;
  const isDarkBackground = bgLum < 0.45;
  const isLowContrast = contrastRatio < 4.5;
  const isMarginalContrast = !isLowContrast && contrastRatio < 7.0;

  // Red/orange/pink/yellow bars look dark to humans sometimes, yet reflect bright red laser light as "white"
  const isRedBarRisk =
    !isInverted &&
    fgRedRefl >= 0.35 &&
    bgRedRefl >= 0.55 &&
    laserContrastPct < 58;

  const warnings: ScannabilityWarning[] = [];

  if (params.formatError) {
    warnings.push({
      id: "format-error",
      severity: "error",
      title: "Input format error",
      detail: "The current value does not match the selected barcode specification.",
    });
  }

  if (isInverted) {
    warnings.push({
      id: "inverted",
      severity: "error",
      title: "Inverted colors detected",
      detail:
        "Light bars on a dark background fail on many retail laser guns and POS scanners. Use dark bars on a white background.",
    });
  }

  if (isRedBarRisk) {
    warnings.push({
      id: "red-bars",
      severity: "error",
      title: "Red-laser scanner risk",
      detail: `Red, orange, or yellow bars reflect 630 nm red laser light as white (only ${laserContrastPct}% red-channel contrast). Switch bars to black, navy, or dark green.`,
    });
  }

  if (isLowContrast) {
    warnings.push({
      id: "low-contrast",
      severity: "error",
      title: `Low contrast (${contrastRatio}:1)`,
      detail:
        "Commercial barcode printing needs at least 7:1 contrast (minimum 4.5:1 for cameras) for reliable first-pass scans.",
    });
  } else if (isMarginalContrast) {
    warnings.push({
      id: "marginal-contrast",
      severity: "warning",
      title: `Moderate contrast (${contrastRatio}:1)`,
      detail:
        "May scan on phone cameras, but thermal ink spread or glossy labels can reduce reliability. Aim for 10:1+.",
    });
  }

  if (!isInverted && isDarkBackground) {
    warnings.push({
      id: "dark-bg",
      severity: "warning",
      title: "Dark label background",
      detail:
        "Colored or dark backgrounds lower quiet-zone brightness and waste thermal printer ink.",
    });
  }

  const hasError = warnings.some((w) => w.severity === "error");
  const hasWarning = warnings.some((w) => w.severity === "warning");

  const laserCompatible =
    !params.formatError &&
    !isInverted &&
    !isRedBarRisk &&
    !isLowContrast &&
    laserContrastPct >= 58;

  const cameraCompatible = !params.formatError && !isLowContrast;

  let grade: ScannabilityGrade = "A";
  if (hasError || isLowContrast || isInverted || (isRedBarRisk && !params.isQrCode)) {
    grade = "FAIL";
  } else if (isMarginalContrast || isDarkBackground) {
    grade = "B";
  } else if (hasWarning) {
    grade = "C";
  } else if (contrastRatio < 10) {
    grade = "B";
  }

  const needsColorFix =
    isInverted || isRedBarRisk || isLowContrast || isMarginalContrast || isDarkBackground;

  return {
    grade,
    contrastRatio,
    laserContrastPct,
    isRedBarRisk,
    isInverted,
    isLowContrast,
    isDarkBackground,
    laserCompatible,
    cameraCompatible,
    needsColorFix,
    warnings,
  };
}
