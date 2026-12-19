import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Play,
  ScanLine,
  ShieldAlert,
  Upload,
} from "lucide-react";
import {
  decodeBarcodeFromImageFile,
  playScannerBeep,
  verifyRenderedBarcodeCanvas,
  type BarcodeVerificationResult,
} from "../lib/realBarcodeScanner";

interface ScanVerifierTabProps {
  isDarkMode: boolean;
  barcodeCanvas: HTMLCanvasElement | null;
  codeValue: string;
  currentType: string;
  foregroundColor: string;
  backgroundColor: string;
  onApplyDecodedCode?: (decodedText: string, format: string) => void;
  showToast: (msg: string) => void;
}

export const ScanVerifierTab: React.FC<ScanVerifierTabProps> = ({
  isDarkMode,
  barcodeCanvas,
  codeValue,
  currentType,
  foregroundColor,
  backgroundColor,
  onApplyDecodedCode,
  showToast,
}) => {
  const [result, setResult] = useState<BarcodeVerificationResult | null>(null);
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [simFilter, setSimFilter] = useState<"normal" | "red_laser" | "print_blur">("normal");
  const [uploadedOutcome, setUploadedOutcome] = useState<{
    filename: string;
    ok: boolean;
    text?: string;
    format?: string;
    note: string;
  } | null>(null);

  const simPreviewRef = useRef<HTMLCanvasElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  const runLiveTest = async (silent = false) => {
    if (!barcodeCanvas || barcodeCanvas.width === 0 || barcodeCanvas.height === 0) {
      if (!silent) showToast("Generate a barcode first before running scan verification.");
      return;
    }
    setIsTesting(true);
    try {
      const report = await verifyRenderedBarcodeCanvas({
        canvas: barcodeCanvas,
        expectedValue: codeValue,
        expectedType: currentType,
      });
      setResult(report);
      if (!silent) {
        if (report.overallStatus === "pass") {
          playScannerBeep();
          showToast(
            report.decodedText
              ? `Verified decode: "${report.decodedText}" (${report.decodedFormat || currentType})`
              : "Print & structural scan verification passed."
          );
        } else {
          showToast("Scan verifier found warnings to fix before printing.");
        }
      }
    } finally {
      setIsTesting(false);
    }
  };

  // Re-run silently when canvas source or active inputs settle
  useEffect(() => {
    const timer = window.setTimeout(() => {
      runLiveTest(true);
    }, 180);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [barcodeCanvas, codeValue, currentType, foregroundColor, backgroundColor]);

  // Draw visual simulator preview canvas (Normal / 650nm Red Laser / Thermal Ink Bleed)
  useEffect(() => {
    const target = simPreviewRef.current;
    if (!target || !barcodeCanvas || barcodeCanvas.width === 0 || barcodeCanvas.height === 0) return;

    const pad = 16;
    const maxW = 360;
    const scale = Math.min(1, maxW / (barcodeCanvas.width + pad * 2));
    target.width = Math.max(120, Math.round((barcodeCanvas.width + pad * 2) * scale));
    target.height = Math.max(60, Math.round((barcodeCanvas.height + pad * 2) * scale));

    const ctx = target.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, target.width, target.height);

    ctx.save();
    if (simFilter === "print_blur") {
      ctx.filter = "blur(0.9px) contrast(90%)";
    }
    ctx.drawImage(
      barcodeCanvas,
      Math.round(pad * scale),
      Math.round(pad * scale),
      Math.round(barcodeCanvas.width * scale),
      Math.round(barcodeCanvas.height * scale)
    );
    ctx.restore();

    if (simFilter === "red_laser") {
      const img = ctx.getImageData(0, 0, target.width, target.height);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        // Show how a monochrome 650nm red laser sensor perceives brightness
        const redLum = d[i];
        d[i] = redLum;
        d[i + 1] = Math.round(redLum * 0.25);
        d[i + 2] = Math.round(redLum * 0.25);
      }
      ctx.putImageData(img, 0, 0);
    }
  }, [barcodeCanvas, simFilter, codeValue, currentType, foregroundColor, backgroundColor]);

  const handleUploadPhotoVerify = async (file: File | undefined) => {
    if (!file) return;
    const outcome = await decodeBarcodeFromImageFile(file);
    if (outcome.ok && outcome.text) {
      playScannerBeep();
      setUploadedOutcome({
        filename: file.name,
        ok: true,
        text: outcome.text,
        format: outcome.format,
        note: `Decoded "${outcome.text}" (${outcome.format || "AUTO"})`,
      });
      showToast(`Photo verified: decoded "${outcome.text}"`);
    } else if (outcome.reason === "unsupported") {
      setUploadedOutcome({
        filename: file.name,
        ok: false,
        note: "This browser lacks native BarcodeDetector image decoding. Try Chrome/Edge on Android or Desktop.",
      });
    } else {
      setUploadedOutcome({
        filename: file.name,
        ok: false,
        note: "Could not read a barcode in that photo. Improve lighting, focus, or quiet-zone margins.",
      });
    }
  };

  const toneBorder =
    result?.overallStatus === "fail"
      ? isDarkMode
        ? "bg-rose-950/35 border-rose-500/45"
        : "bg-rose-50 border-rose-300"
      : result?.overallStatus === "warn"
        ? isDarkMode
          ? "bg-amber-950/30 border-amber-500/40"
          : "bg-amber-50 border-amber-300"
        : isDarkMode
          ? "bg-emerald-950/25 border-emerald-500/35"
          : "bg-emerald-50 border-emerald-300";

  const StatusIcon =
    result?.overallStatus === "fail"
      ? ShieldAlert
      : result?.overallStatus === "warn"
        ? AlertTriangle
        : CheckCircle2;

  const statusIconColor =
    result?.overallStatus === "fail"
      ? "text-rose-500"
      : result?.overallStatus === "warn"
        ? "text-amber-500"
        : "text-emerald-500";

  return (
    <div
      className={`rounded-2xl border p-3.5 sm:p-4 space-y-4 min-w-0 ${
        isDarkMode ? "bg-slate-950/60 border-slate-800" : "bg-slate-50/70 border-slate-200"
      }`}
    >
      {/* Top Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <ScanLine className="w-4 h-4 text-cyan-500 shrink-0" />
          <span className={`text-xs font-extrabold uppercase tracking-wider ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            Live Optical Decode &amp; Print Test
          </span>
        </div>

        <button
          type="button"
          onClick={() => runLiveTest(false)}
          disabled={isTesting}
          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 text-white text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <Play className="w-3.5 h-3.5" />
          <span>{isTesting ? "Testing..." : "Run Decode Test"}</span>
        </button>
      </div>

      {/* Verification Summary Banner */}
      {result && (
        <div className={`p-3 rounded-xl border space-y-2 ${toneBorder}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <StatusIcon className={`w-4 h-4 shrink-0 ${statusIconColor}`} />
              <span className={`text-xs font-extrabold ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                {result.summaryTitle}
              </span>
            </div>
            <span className={`text-[10px] font-mono ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
              Tested {result.testedAt}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            <div className={`p-2 rounded-lg border ${isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"}`}>
              <div className={`text-[9px] uppercase font-bold ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                Expected vs Decoded
              </div>
              <div className={`font-mono font-bold truncate mt-0.5 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                {result.opticalSupported
                  ? result.decodedText || "Not detected"
                  : "Pixel audit only"}
              </div>
            </div>

            <div className={`p-2 rounded-lg border ${isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"}`}>
              <div className={`text-[9px] uppercase font-bold ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                Quiet Zone (L / R)
              </div>
              <div className={`font-mono font-bold mt-0.5 ${result.quietZoneOk ? "text-emerald-500" : "text-amber-500"}`}>
                {result.leftQuietPx}px / {result.rightQuietPx}px
              </div>
            </div>

            <div className={`p-2 rounded-lg border ${isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"}`}>
              <div className={`text-[9px] uppercase font-bold ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                Pixel Contrast
              </div>
              <div className={`font-mono font-bold mt-0.5 ${result.pixelContrastRatio >= 7 ? "text-emerald-500" : "text-rose-500"}`}>
                {result.pixelContrastRatio}:1
              </div>
            </div>

            <div className={`p-2 rounded-lg border ${isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"}`}>
              <div className={`text-[9px] uppercase font-bold ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                650nm Red Laser
              </div>
              <div className={`font-mono font-bold mt-0.5 ${result.redLaserContrastPct >= 58 ? "text-emerald-500" : "text-rose-500"}`}>
                {result.redLaserContrastPct}% drop
              </div>
            </div>
          </div>

          <div className={`text-[11px] font-medium ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
            <strong>Check-Digit / Payload:</strong> {result.checkDigitNote}
          </div>
        </div>
      )}

      {/* Multi-Pass Optical & Print Stress Matrix */}
      {result && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {result.passes.map((pass) => (
            <div
              key={pass.id}
              className={`p-2.5 rounded-xl border text-[11px] ${
                isDarkMode ? "bg-slate-900/70 border-slate-800" : "bg-white border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className={`font-bold ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>
                  {pass.label}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase shrink-0 ${
                    !pass.supported
                      ? "bg-slate-600/20 text-slate-400"
                      : pass.passed
                        ? "bg-emerald-500/20 text-emerald-500"
                        : "bg-rose-500/20 text-rose-500"
                  }`}
                >
                  {!pass.supported ? "N/A" : pass.passed ? "PASS" : "FAIL"}
                </span>
              </div>
              <p className={`text-[10px] leading-snug ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                {pass.note}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Visual Scanner Condition Simulator */}
      <div
        className={`p-3 rounded-xl border space-y-2.5 ${
          isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={`text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
            Scanner Vision Simulator
          </span>
          <div className="flex flex-wrap items-center gap-1">
            {[
              { id: "normal" as const, label: "Phone Camera" },
              { id: "red_laser" as const, label: "650nm Red Laser" },
              { id: "print_blur" as const, label: "Ink Bleed" },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setSimFilter(mode.id)}
                className={`min-h-[30px] px-2.5 py-1 rounded-lg border text-[10px] font-bold cursor-pointer transition-colors ${
                  simFilter === mode.id
                    ? "bg-cyan-600 border-cyan-600 text-white"
                    : isDarkMode
                      ? "bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800"
                      : "bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-center bg-slate-100 dark:bg-slate-950 p-2 rounded-lg border border-slate-200 dark:border-slate-800">
          <canvas
            ref={simPreviewRef}
            aria-label="Simulated scanner optical view"
            className="max-w-full h-auto rounded"
          />
        </div>
      </div>

      {/* Verify a Printed Sticker Photo */}
      <div
        className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2.5 ${
          isDarkMode ? "bg-slate-900/60 border-slate-800" : "bg-white border-slate-200"
        }`}
      >
        <div className="min-w-0 flex-1">
          <div className={`text-xs font-bold flex items-center gap-1.5 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            <Camera className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
            <span>Test Printed Label Photo</span>
          </div>
          <p className={`text-[10px] mt-0.5 ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
            Upload a camera photo of your printed barcode to verify real-world decoding locally.
          </p>
        </div>

        <input
          ref={uploadInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            handleUploadPhotoVerify(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => uploadInputRef.current?.click()}
          className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 ${
            isDarkMode
              ? "bg-slate-950 border-slate-700 text-slate-200 hover:bg-slate-800"
              : "bg-slate-50 border-slate-300 text-slate-800 hover:bg-slate-100"
          }`}
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Upload Photo</span>
        </button>

        {uploadedOutcome && (
          <div
            className={`w-full mt-1 p-2.5 rounded-lg border text-[11px] flex flex-wrap items-center justify-between gap-2 ${
              uploadedOutcome.ok
                ? isDarkMode
                  ? "bg-emerald-950/30 border-emerald-500/35 text-emerald-300"
                  : "bg-emerald-50 border-emerald-300 text-emerald-800"
                : isDarkMode
                  ? "bg-amber-950/30 border-amber-500/35 text-amber-300"
                  : "bg-amber-50 border-amber-300 text-amber-800"
            }`}
          >
            <span className="truncate">
              <strong>{uploadedOutcome.filename}:</strong> {uploadedOutcome.note}
            </span>
            {uploadedOutcome.ok && uploadedOutcome.text && onApplyDecodedCode && (
              <button
                type="button"
                onClick={() =>
                  onApplyDecodedCode(
                    uploadedOutcome.text!,
                    uploadedOutcome.format || "CODE128"
                  )
                }
                className="min-h-[30px] px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold cursor-pointer shrink-0"
              >
                Load into Studio
              </button>
            )}
          </div>
        )}
      </div>

      {/* Actionable Tips */}
      {result && result.recommendations.length > 0 && (
        <ul className={`text-[11px] space-y-1 pl-4 list-disc ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
          {result.recommendations.map((rec, i) => (
            <li key={i}>{rec}</li>
          ))}
        </ul>
      )}
    </div>
  );
};
