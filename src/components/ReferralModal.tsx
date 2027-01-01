import React, { useState, useEffect } from "react";
import { getBaseUrl } from "../lib/urlHelper";
import { trackAppEvent } from "../lib/analytics";

function isAnalyticsConsented(): boolean {
  try {
    const raw = window.localStorage.getItem("cookie_consent_preferences");
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { analytics?: boolean };
    return Boolean(parsed.analytics);
  } catch {
    return false;
  }
}

export interface ReferralState {
  referralCode: string;
  referralCount: number;
  unlockedTiers: number[];
  claimedRewards: string[];
  referredBy?: string;
}

interface ReferralModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  showToast: (msg: string) => void;
  referralState: ReferralState;
  onUpdateReferralState: (newState: ReferralState) => void;
}

export function ReferralModal({
  isOpen,
  onClose,
  isDarkMode,
  showToast,
  referralState,
  onUpdateReferralState,
}: ReferralModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  // Fail-closed guard: localStorage referral state must never unlock bulk limits or premium tiers without backend verification
  useEffect(() => {
    if (
      referralState.referralCount > 0 ||
      referralState.unlockedTiers.length > 0 ||
      referralState.claimedRewards.length > 0
    ) {
      onUpdateReferralState({
        referralCode: referralState.referralCode,
        referralCount: 0,
        unlockedTiers: [],
        claimedRewards: [],
        ...(referralState.referredBy ? { referredBy: referralState.referredBy } : {}),
      });
    }
  }, [referralState, onUpdateReferralState]);

  // Derive the full canonical shareable URL dynamically (Zero hardcoded domains, zero personal data)
  const origin = getBaseUrl();
  const safeCode = (referralState.referralCode || "BP-SHARE").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 24);
  const shareUrl = `${origin}/?ref=${encodeURIComponent(safeCode)}&utm_source=referral`;

  const shareText = `Generate barcodes & QR codes free on BarcoderPro! Open now: ${shareUrl}`;

  const recordShareIfConsented = (method: string) => {
    if (isAnalyticsConsented()) {
      trackAppEvent("referral_shared", { method });
    }
  };

  const handleCopyLink = () => {
    try {
      navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      recordShareIfConsented("copy");
      showToast("📋 Referral link copied to clipboard!");
      setTimeout(() => setCopied(false), 3000);
    } catch {
      showToast("⚠️ Please copy link manually: " + shareUrl);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: "Barcoder Pro — Free Barcode & QR Generator",
          text: "Create free retail & warehouse barcodes and QR codes in your browser.",
          url: shareUrl,
        });
        recordShareIfConsented("native_share");
        return;
      } catch (err) {
        // User cancelled native share sheet or unsupported in iframe — fall back silently or copy
        if (err instanceof Error && err.name === "AbortError") return;
      }
    }
    handleCopyLink();
  };

  const whatsappHref = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;
  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`;
  const twitterHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
  const linkedInHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
  const emailHref = `mailto:?subject=${encodeURIComponent("Free Barcode & QR Code Generator - BarcoderPro")}&body=${encodeURIComponent(shareText)}`;

  if (!isOpen) return null;

  const currentCount = 0;
  const progressPercent = 0;

  return (
    <div
      className="fixed inset-0 z-[2500] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-fade"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-xl max-h-[90vh] rounded-3xl border shadow-2xl flex flex-col overflow-hidden transition-all duration-300 ${
          isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
        }`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="referral-modal-title"
      >
        {/* MODAL HEADER */}
        <div
          className={`px-5 py-4 border-b flex items-center justify-between gap-3 shrink-0 ${
            isDarkMode ? "border-slate-800 bg-slate-900/70" : "border-slate-200 bg-slate-50"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center text-xl font-black shadow-md shrink-0">
              🎁
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="referral-modal-title" className="text-base sm:text-lg font-black tracking-tight">
                  Share &amp; Refer
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  Rewards Coming Soon
                </span>
              </div>
              <p className={`text-[11px] ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                All tools are Free Forever, supported by ads. Server-verified referral rewards are Coming Soon.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className={`w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center font-bold text-sm transition-colors cursor-pointer shrink-0 ${
              isDarkMode ? "text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700" : "text-slate-600 hover:text-slate-900 bg-slate-200 hover:bg-slate-300"
            }`}
            title="Close Share & Refer"
            aria-label="Close Share & Refer"
          >
            ✕
          </button>
        </div>

        {/* MODAL SCROLLABLE BODY */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* PROGRESS SUMMARY CARD */}
          <div
            className={`p-4 rounded-2xl border ${
              isDarkMode
                ? "bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/20 border-amber-500/30"
                : "bg-gradient-to-br from-amber-50/60 to-yellow-50/40 border-amber-200"
            }`}
          >
            <div className="flex justify-between items-center mb-2">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-500">
                  Referral Program Status
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black">{currentCount}</span>
                  <span className={`text-xs font-bold ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                    / Verified Invites (Coming Soon)
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold text-slate-400 block">Current Plan</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-black bg-amber-500 text-slate-950">
                  🌱 Free Tier (250 Batch)
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-700/30 h-2.5 rounded-full overflow-hidden mb-1">
              <div
                className="bg-gradient-to-r from-amber-500 to-yellow-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[10px] font-bold text-slate-400">
              <span>Free (250 Batch)</span>
              <span>Verified Tiers: Coming Soon</span>
            </div>
          </div>

          {/* SHAREABLE LINK SECTION */}
          <div className="space-y-2">
            <label className={`block text-xs font-bold uppercase tracking-wider ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
              Share Canonical Referral Link
            </label>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div
                className={`flex-1 px-3.5 py-2.5 rounded-xl border font-mono text-xs truncate select-all ${
                  isDarkMode ? "bg-slate-950 border-slate-750 text-amber-300" : "bg-slate-50 border-slate-300 text-amber-800"
                }`}
                title={shareUrl}
              >
                {shareUrl}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="min-h-[44px] flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md shrink-0 flex items-center justify-center gap-1.5"
                >
                  📲 Share
                </button>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="min-h-[44px] flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md shadow-blue-600/20 shrink-0 flex items-center justify-center gap-1.5"
                >
                  {copied ? "✓ Copied" : "📋 Copy"}
                </button>
              </div>
            </div>
            <p className={`text-[10px] ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
              Rewards are Coming Soon — backend verification is required before any referral reward activates. Clicks, duplicates, and self-referrals do not grant rewards.
            </p>
          </div>

          {/* 1-CLICK VIRAL SHARE BUTTONS */}
          <div className="space-y-2">
            <label className={`block text-xs font-bold uppercase tracking-wider ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
              Instant 1-Click Share
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95"
                title="Share on WhatsApp"
              >
                <span>💬</span> WhatsApp
              </a>
              <a
                href={telegramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#0088cc] hover:bg-[#0077b5] text-white text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95"
                title="Share on Telegram"
              >
                <span>✈️</span> Telegram
              </a>
              <a
                href={twitterHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-black hover:bg-slate-900 border border-slate-700 text-white text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95"
                title="Share on X / Twitter"
              >
                <span>𝕏</span> Post
              </a>
              <a
                href={linkedInHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#0A66C2] hover:bg-[#084e96] text-white text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95"
                title="Share on LinkedIn"
              >
                <span>💼</span> LinkedIn
              </a>
              <a
                href={emailHref}
                className={`min-h-[44px] flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95 ${
                  isDarkMode ? "bg-slate-900 border-slate-750 text-slate-200 hover:bg-slate-800" : "bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200"
                }`}
                title="Send Invite via Email"
              >
                <span>✉️</span> Email
              </a>
            </div>
          </div>

          {/* REWARDS & TIERS BREAKDOWN */}
          <div className="space-y-3">
            <h3 className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
              Planned Referral Tiers (Coming Soon)
            </h3>

            <div className="space-y-2.5">
              {/* TIER 1 */}
              <div
                className={`p-3.5 rounded-2xl border flex items-start justify-between gap-3 transition-all ${
                  isDarkMode ? "border-slate-800 bg-slate-900/40" : "border-slate-200 bg-slate-50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm shrink-0 font-bold bg-slate-700/50 text-slate-400">
                    1
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-xs">Tier 1: Batch Quota Expansion</span>
                      <span className="px-2 py-0.2 rounded-full text-[9px] font-black bg-slate-500/20 text-slate-400 border border-slate-500/30 uppercase">
                        Coming Soon
                      </span>
                    </div>
                    <p className={`text-[11px] mt-0.5 ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>
                      Coming Soon — requires server-verified referrals. Current free limit is 250 barcodes per batch.
                    </p>
                  </div>
                </div>
              </div>

              {/* TIER 2 */}
              <div
                className={`p-3.5 rounded-2xl border flex items-start justify-between gap-3 transition-all ${
                  isDarkMode ? "border-slate-800 bg-slate-900/40" : "border-slate-200 bg-slate-50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm shrink-0 font-bold bg-slate-700/50 text-slate-400">
                    3
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-xs">Tier 2: Team Vector &amp; Template Pack</span>
                      <span className="px-2 py-0.2 rounded-full text-[9px] font-black bg-slate-500/20 text-slate-400 border border-slate-500/30 uppercase">
                        Coming Soon
                      </span>
                    </div>
                    <p className={`text-[11px] mt-0.5 ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>
                      Coming Soon — QR custom logo embed and SVG/PNG exports are already free in the main studio.
                    </p>
                  </div>
                </div>
              </div>

              {/* TIER 3 */}
              <div
                className={`p-3.5 rounded-2xl border flex items-start justify-between gap-3 transition-all ${
                  isDarkMode ? "border-slate-800 bg-slate-900/40" : "border-slate-200 bg-slate-50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm shrink-0 font-bold bg-slate-700/50 text-slate-400">
                    5
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-xs">Tier 3: High-Volume Batch Quota</span>
                      <span className="px-2 py-0.2 rounded-full text-[9px] font-black bg-slate-500/20 text-slate-400 border border-slate-500/30 uppercase">
                        Coming Soon
                      </span>
                    </div>
                    <p className={`text-[11px] mt-0.5 ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>
                      Coming Soon — server-side verified signup &amp; anti-abuse verification required before referral rewards launch.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* MODAL FOOTER */}
        <div
          className={`px-5 py-3 border-t flex items-center justify-between gap-3 shrink-0 ${
            isDarkMode ? "border-slate-800 bg-slate-900/60" : "border-slate-200 bg-slate-50"
          }`}
        >
          <span className={`text-[11px] ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
            Referral Code: <strong className="font-mono text-amber-500">{referralState.referralCode}</strong>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md shadow-blue-600/20 active:scale-95"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
