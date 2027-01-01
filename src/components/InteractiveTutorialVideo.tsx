import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  CheckCircle2,
  Barcode,
  FileSpreadsheet,
  Sliders,
  Download,
  Sparkles,
  ArrowRight
} from "lucide-react";

interface TutorialStep {
  id: number;
  timeRange: string;
  durationSec: number;
  badge: string;
  title: string;
  caption: string;
  narration: string;
  proTip: string;
  ctaLabel?: string;
  ctaHref?: string;
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 0,
    timeRange: "0:00 – 0:15",
    durationSec: 15,
    badge: "Step 1 of 4",
    title: "Select Symbology or Smart QR Template",
    caption:
      "Pick from 18+ ISO/GS1 formats—Code 128 for warehouse cartons, EAN-13/UPC-A for retail POS & Amazon FBA, or Smart QR for Wi-Fi, UPI, and vCards.",
    narration:
      "Step one. Choose your barcode standard from eighteen commercial formats. Use E A N thirteen or U P C A for retail checkout, Code one twenty eight for shipping labels, or Smart Q R for Wi-Fi and U P I payments.",
    proTip: "Retail checkout requires registered GS1 GTIN digits; internal warehouse SKUs work free with Code 128.",
    ctaLabel: "Open Code 128 Maker",
    ctaHref: "/code128-generator"
  },
  {
    id: 1,
    timeRange: "0:15 – 0:30",
    durationSec: 15,
    badge: "Step 2 of 4",
    title: "Enter SKU Data or Upload Bulk CSV",
    caption:
      "Type a single SKU with automatic Modulo-10 check-digit verification, or switch to Bulk Mode to paste 500+ sequential serials from Excel or Google Sheets.",
    narration:
      "Step two. Enter your product digits or S K U text. Barcoder Pro automatically validates your Modulo ten check digit in real time, or lets you upload hundreds of rows via C S V in Bulk Mode.",
    proTip: "Everything renders 100% locally in your browser RAM—zero inventory numbers ever leave your device.",
    ctaLabel: "Try Bulk CSV Generator",
    ctaHref: "/bulk-barcode-generator"
  },
  {
    id: 2,
    timeRange: "0:30 – 0:45",
    durationSec: 15,
    badge: "Step 3 of 4",
    title: "Calibrate Thermal Printer DPI & Quiet Zones",
    caption:
      "Match bar width (X-dimension) to 203 DPI or 300 DPI Zebra/Rollo thermal printheads, enforce 10X quiet-zone margins, or embed a center brand logo on QR codes.",
    narration:
      "Step three. Calibrate bar width and quiet zone margins to match two oh three or three hundred D P I thermal label printers, ensuring instant first-pass laser scanning.",
    proTip: "Always keep dark bars (#000000) on a bright white background (#FFFFFF) — never print red bars for laser scanners.",
    ctaLabel: "Read DPI Print Guide",
    ctaHref: "/blog/print-quality-dpi-guide"
  },
  {
    id: 3,
    timeRange: "0:45 – 1:00",
    durationSec: 15,
    badge: "Step 4 of 4",
    title: "Export Crisp Vector SVG, PNG, ZIP, or A4 Sheet",
    caption:
      "Download infinite-resolution SVG for Adobe Illustrator, 600 DPI PNG for thermal labels, batch ZIP archives, or print multi-column A4/Avery 5160 sticker sheets.",
    narration:
      "Step four. Export crystal clear vector S V G for packaging designers, high resolution P N G, bulk Z I P archives, or multi-column A four sticker sheets with zero watermarks.",
    proTip: "Pin frequent SKUs to your local Saved Projects Vault to reprint anytime—even offline.",
    ctaLabel: "Open Saved Vault",
    ctaHref: "/saved-projects"
  }
];

interface InteractiveTutorialVideoProps {
  onNavigate?: (path: string) => void;
  compact?: boolean;
}

export const InteractiveTutorialVideo: React.FC<InteractiveTutorialVideoProps> = ({
  onNavigate,
  compact = false
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [stepProgress, setStepProgress] = useState(0); // 0 to 100 within current 15s chapter
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const lastSpokenStepRef = useRef<number | null>(null);

  const speakStep = useCallback(
    (stepIndex: number) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      if (!voiceEnabled) return;
      const utterance = new SpeechSynthesisUtterance(TUTORIAL_STEPS[stepIndex].narration);
      utterance.rate = 1.02;
      utterance.pitch = 1.0;
      utterance.lang = "en-US";
      window.speechSynthesis.speak(utterance);
    },
    [voiceEnabled]
  );

  useEffect(() => {
    if (!isPlaying) {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      lastSpokenStepRef.current = null;
      return;
    }

    if (voiceEnabled && lastSpokenStepRef.current !== activeStep) {
      lastSpokenStepRef.current = activeStep;
      speakStep(activeStep);
    }

    const tickMs = 150;
    const increment = (tickMs / (TUTORIAL_STEPS[activeStep].durationSec * 1000)) * 100;

    const timer = window.setInterval(() => {
      setStepProgress((prev) => {
        if (prev + increment >= 100) {
          setActiveStep((currentStep) => {
            if (currentStep + 1 < TUTORIAL_STEPS.length) {
              return currentStep + 1;
            }
            setIsPlaying(false);
            return 0;
          });
          return 0;
        }
        return prev + increment;
      });
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, activeStep, voiceEnabled, speakStep]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const totalElapsedSeconds = Math.min(
    60,
    Math.floor(activeStep * 15 + (stepProgress / 100) * 15)
  );
  const formattedElapsed = `0:${totalElapsedSeconds.toString().padStart(2, "0")}`;

  const handleTogglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const handleRestart = () => {
    setActiveStep(0);
    setStepProgress(0);
    lastSpokenStepRef.current = null;
    setIsPlaying(true);
  };

  const handleSelectStep = (idx: number) => {
    setActiveStep(idx);
    setStepProgress(0);
    lastSpokenStepRef.current = null;
    if (isPlaying && voiceEnabled) {
      speakStep(idx);
      lastSpokenStepRef.current = idx;
    }
  };

  const handleToggleVoice = () => {
    const next = !voiceEnabled;
    setVoiceEnabled(next);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      if (next && isPlaying) {
        const utterance = new SpeechSynthesisUtterance(TUTORIAL_STEPS[activeStep].narration);
        utterance.rate = 1.02;
        utterance.lang = "en-US";
        window.speechSynthesis.speak(utterance);
        lastSpokenStepRef.current = activeStep;
      }
    }
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (onNavigate && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
      e.preventDefault();
      onNavigate(href);
    }
  };

  const step = TUTORIAL_STEPS[activeStep];

  return (
    <section
      aria-label="60-Second Interactive Barcode Workflow Walkthrough"
      className={`w-full max-w-full overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg ${
        compact ? "p-4 sm:p-5" : "p-5 sm:p-7"
      }`}
    >
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>60-Second Quick Walkthrough • Zero Buffering</span>
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            How to Generate Print-Ready Commercial Barcodes in Under 60 Seconds
          </h2>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? "Pause 60-second tutorial walkthrough" : "Play 60-second tutorial walkthrough"}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-colors shadow-sm cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            <span>{isPlaying ? "Pause" : stepProgress > 0 || activeStep > 0 ? "Resume" : "Watch 60s Guide"}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleVoice}
            aria-label={voiceEnabled ? "Mute voice narration" : "Enable English voice narration"}
            title={voiceEnabled ? "Voice Narration On" : "Enable Voice Narration"}
            className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
              voiceEnabled
                ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
                : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
            }`}
          >
            <span className="sr-only">{voiceEnabled ? "Mute voice narration" : "Enable English voice narration"}</span>
            {voiceEnabled ? <Volume2 className="w-4 h-4" aria-hidden="true" /> : <VolumeX className="w-4 h-4" aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={handleRestart}
            aria-label="Restart tutorial from Step 1"
            title="Restart from 0:00"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <span className="sr-only">Restart tutorial from Step 1</span>
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Interactive Stage (Fixed Layout Height to Guarantee 0.00 CLS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-5 items-stretch">
        {/* Visual Preview Canvas */}
        <div className="lg:col-span-7 rounded-xl bg-slate-950 text-white p-5 sm:p-6 flex flex-col justify-between min-h-[250px] sm:min-h-[270px] relative overflow-hidden border border-slate-800">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-400 font-mono">
            <span className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-indigo-300 font-semibold">
              {step.badge} • {step.timeRange}
            </span>
            <span>{formattedElapsed} / 1:00</span>
          </div>

          {/* Step-Specific Crisp Vector Scene */}
          <div className="my-4 flex flex-col items-center justify-center text-center">
            {activeStep === 0 && (
              <div className="w-full max-w-md grid grid-cols-3 gap-2.5">
                {[
                  { label: "CODE 128", sub: "Shipping / SKU", active: true },
                  { label: "EAN-13", sub: "Global Retail", active: false },
                  { label: "SMART QR", sub: "Wi-Fi / UPI / URL", active: false }
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`rounded-lg p-3 border text-left transition-all ${
                      item.active
                        ? "border-indigo-400 bg-indigo-500/20 text-white shadow-sm"
                        : "border-slate-800 bg-slate-900/90 text-slate-300"
                    }`}
                  >
                    <Barcode className="w-5 h-5 text-indigo-400 mb-1.5" />
                    <div className="font-bold text-xs sm:text-sm truncate">{item.label}</div>
                    <div className="text-[11px] text-slate-400 truncate">{item.sub}</div>
                  </div>
                ))}
              </div>
            )}

            {activeStep === 1 && (
              <div className="w-full max-w-md rounded-xl bg-slate-900 border border-slate-800 p-4 text-left space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-mono">INPUT PAYLOAD / CSV BATCH</span>
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Mod-10 Checksum Valid
                  </span>
                </div>
                <div className="font-mono text-sm sm:text-base bg-slate-950 border border-indigo-500/40 rounded-lg px-3 py-2 text-indigo-200 tracking-wider">
                  890123456789 → Check Digit: 5
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Bulk Range Ready: SKU-1001 .. SKU-1500 (100% Client-Side RAM)</span>
                </div>
              </div>
            )}

            {activeStep === 2 && (
              <div className="w-full max-w-md flex flex-col sm:flex-row items-center gap-4 bg-white text-slate-900 rounded-xl p-4 shadow-inner">
                <div className="shrink-0 px-3 py-2 border-2 border-dashed border-indigo-300 rounded-lg bg-white">
                  <svg
                    viewBox="0 0 180 64"
                    className="w-36 h-14"
                    role="img"
                    aria-label="Calibrated Code 128 barcode preview with 10X quiet zone"
                  >
                    <rect width="180" height="64" fill="#FFFFFF" />
                    {[18, 22, 28, 31, 38, 44, 48, 55, 62, 66, 74, 79, 86, 92, 96, 104, 110, 115, 123, 129, 134, 142, 148, 154, 159].map(
                      (x, i) => (
                        <rect
                          key={x}
                          x={x}
                          y={6}
                          width={i % 3 === 0 ? 3.5 : 2}
                          height={42}
                          fill="#000000"
                        />
                      )
                    )}
                    <text
                      x="90"
                      y="59"
                      textAnchor="middle"
                      fontSize="9"
                      fontFamily="monospace"
                      fontWeight="bold"
                      fill="#0f172a"
                    >
                      8901234567895
                    </text>
                  </svg>
                </div>
                <div className="text-left space-y-1 text-xs">
                  <div className="inline-flex items-center gap-1 font-bold text-indigo-700">
                    <Sliders className="w-3.5 h-3.5" /> 300 DPI Thermal Lock
                  </div>
                  <p className="text-slate-600 leading-snug">
                    10X left/right quiet zones enforced so handheld laser & POS scanners read on the first pass.
                  </p>
                </div>
              </div>
            )}

            {activeStep === 3 && (
              <div className="w-full max-w-md grid grid-cols-2 gap-2.5 text-left">
                {[
                  { fmt: "Vector SVG", desc: "Infinite scale for Illustrator & Corel" },
                  { fmt: "600 DPI PNG", desc: "Zebra / Rollo thermal labels" },
                  { fmt: "Batch ZIP", desc: "500+ sequential SKUs in 1 click" },
                  { fmt: "A4 Sticker PDF", desc: "Avery 5160 & custom label grids" }
                ].map((exp) => (
                  <div
                    key={exp.fmt}
                    className="rounded-lg bg-slate-900 border border-emerald-500/30 p-3 flex items-start gap-2.5"
                  >
                    <Download className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-white">{exp.fmt}</div>
                      <div className="text-[11px] text-slate-400 leading-tight mt-0.5">{exp.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-indigo-500 h-full transition-all duration-150"
              style={{
                width: `${((activeStep * 100 + stepProgress) / (TUTORIAL_STEPS.length * 100)) * 100}%`
              }}
            />
          </div>
        </div>

        {/* Human Explanation & Chapter Selector */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
          <div className="space-y-2.5">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {step.title}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {step.caption}
            </p>
            <div className="rounded-xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 p-3 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
              <strong className="font-bold">Warehouse Pro Tip:</strong> {step.proTip}
            </div>
            {step.ctaHref && step.ctaLabel && (
              <div className="pt-1">
                <a
                  href={step.ctaHref}
                  onClick={(e) => handleLinkClick(e, step.ctaHref!)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline min-h-[36px]"
                >
                  <span>{step.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>

          {/* Clickable Chapter Timeline */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            {TUTORIAL_STEPS.map((chap, idx) => {
              const selected = idx === activeStep;
              return (
                <button
                  key={chap.id}
                  type="button"
                  onClick={() => handleSelectStep(idx)}
                  aria-label={`Jump to ${chap.badge}: ${chap.title}`}
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-left border transition-all cursor-pointer ${
                    selected
                      ? "border-indigo-600 bg-indigo-50/90 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-200 font-bold"
                      : "border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <div className="text-[10px] uppercase tracking-wider opacity-75">{chap.timeRange}</div>
                  <div className="text-xs truncate">{chap.badge}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default InteractiveTutorialVideo;
