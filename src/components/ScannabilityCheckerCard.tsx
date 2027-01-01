import React, { useMemo } from "react";
import { AlertTriangle, CheckCircle2, ShieldAlert, Wand2 } from "lucide-react";
import { evaluateBarcodeScannability } from "../lib/scannabilityChecker";

interface ScannabilityCheckerCardProps {
  isDarkMode: boolean;
  foregroundColor: string;
  backgroundColor: string;
  currentType: string;
  formatError: boolean;
  onFixColors: () => void;
}

export const ScannabilityCheckerCard: React.FC<ScannabilityCheckerCardProps> = ({
  isDarkMode,
  foregroundColor,
  backgroundColor,
  currentType,
  formatError,
  onFixColors,
}) => {
  const report = useMemo(
    () =>
      evaluateBarcodeScannability({
        foregroundColor,
        backgroundColor,
        formatError,
        isQrCode: currentType === "QR",
      }),
    [foregroundColor, backgroundColor, formatError, currentType]
  );

  const isPass = report.grade === "A";
  const isFail = report.grade === "FAIL";

  const containerTone = isFail
    ? isDarkMode
      ? "bg-rose-950/35 border-rose-500/45"
      : "bg-rose-50 border-rose-300"
    : !isPass
      ? isDarkMode
        ? "bg-amber-950/30 border-amber-500/40"
        : "bg-amber-50 border-amber-300"
      : isDarkMode
        ? "bg-emerald-950/25 border-emerald-500/30"
        : "bg-emerald-50/80 border-emerald-200";

  const badgeTone = isFail
    ? "bg-rose-600 text-white"
    : !isPass
      ? "bg-amber-500 text-slate-950"
      : "bg-emerald-600 text-white";

  const StatusIcon = isFail ? ShieldAlert : !isPass ? AlertTriangle : CheckCircle2;
  const iconTone = isFail
    ? "text-rose-500"
    : !isPass
      ? "text-amber-500"
      : "text-emerald-500";

  return (
    <section
      aria-label="Live Scannability and Laser Contrast Check"
      className={`p-2 sm:p-2.5 rounded-xl border min-w-0 max-w-full transition-colors ${containerTone}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <StatusIcon className={`w-4 h-4 shrink-0 ${iconTone}`} />
          <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider shrink-0 ${badgeTone}`}>
            {isFail ? "Check Input" : isPass ? "High Contrast" : "Low Contrast"}
          </span>
          <span
            className={`text-xs font-extrabold truncate ${
              isDarkMode ? "text-slate-100" : "text-slate-900"
            }`}
          >
            {report.contrastRatio}:1 Contrast
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
          <span
            className={`px-2 py-0.5 rounded-md border ${
              report.laserCompatible
                ? isDarkMode
                  ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                  : "bg-white border-emerald-300 text-emerald-700"
                : isDarkMode
                  ? "bg-rose-500/15 border-rose-500/30 text-rose-300"
                  : "bg-white border-rose-300 text-rose-700"
            }`}
          >
            {report.laserCompatible ? "Dark/light contrast" : "Red-light risk"}
          </span>
          <span
            className={`px-2 py-0.5 rounded-md border ${
              report.cameraCompatible
                ? isDarkMode
                  ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                  : "bg-white border-emerald-300 text-emerald-700"
                : isDarkMode
                  ? "bg-rose-500/15 border-rose-500/30 text-rose-300"
                  : "bg-white border-rose-300 text-rose-700"
            }`}
          >
            {report.cameraCompatible ? "Readable contrast" : "Camera risk"}
          </span>
        </div>
      </div>

      {report.warnings.length > 0 && (
        <ul className="mt-2.5 space-y-1.5">
          {report.warnings.map((w) => (
            <li
              key={w.id}
              className={`text-[11px] leading-snug ${
                isDarkMode ? "text-slate-200" : "text-slate-800"
              }`}
            >
              <strong
                className={
                  w.severity === "error"
                    ? isDarkMode
                      ? "text-rose-300"
                      : "text-rose-700"
                    : isDarkMode
                      ? "text-amber-300"
                      : "text-amber-800"
                }
              >
                {w.title}:
              </strong>{" "}
              {w.detail}
            </li>
          ))}
        </ul>
      )}

      {report.needsColorFix && (
        <div className="mt-2.5 flex justify-end">
          <button
            type="button"
            onClick={onFixColors}
            className={`min-h-[40px] px-3 py-1.5 rounded-xl text-[11px] font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors ${
              isDarkMode
                ? "bg-white hover:bg-slate-100 text-slate-900"
                : "bg-slate-900 hover:bg-slate-800 text-white"
            }`}
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Fix Colors for Print (Black / White)</span>
          </button>
        </div>
      )}
    </section>
  );
};
