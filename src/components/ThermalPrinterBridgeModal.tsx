import React, { useState, useEffect, useRef } from "react";
import { Printer, Check, Wifi, WifiOff, AlertCircle, RefreshCw, Send, X } from "lucide-react";

const PRINTER_BRIDGE_STORAGE_KEY = "barcoderpro_printer_bridge_v1";

interface PrinterBridgeConfig {
  bridgeHost: string;
  printerLanguage: "ZPL" | "TSPL";
  autoConnect: boolean;
}

function isSafePrinterWebSocketUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === "ws:" || parsed.protocol === "wss:";
  } catch {
    return false;
  }
}

function loadBridgeConfig(): PrinterBridgeConfig {
  if (typeof window === "undefined") {
    return { bridgeHost: "ws://localhost:9100", printerLanguage: "ZPL", autoConnect: false };
  }
  try {
    const raw = localStorage.getItem(PRINTER_BRIDGE_STORAGE_KEY);
    if (!raw) return { bridgeHost: "ws://localhost:9100", printerLanguage: "ZPL", autoConnect: false };
    const parsed = JSON.parse(raw) as Partial<PrinterBridgeConfig>;
    return {
      bridgeHost: typeof parsed.bridgeHost === "string" && isSafePrinterWebSocketUrl(parsed.bridgeHost)
        ? parsed.bridgeHost
        : "ws://localhost:9100",
      printerLanguage: parsed.printerLanguage === "TSPL" ? "TSPL" : "ZPL",
      autoConnect: Boolean(parsed.autoConnect),
    };
  } catch {
    return { bridgeHost: "ws://localhost:9100", printerLanguage: "ZPL", autoConnect: false };
  }
}

interface ThermalPrinterBridgeModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  rawCommandText: string;
  showToast: (msg: string) => void;
}

export const ThermalPrinterBridgeModal: React.FC<ThermalPrinterBridgeModalProps> = ({
  isOpen,
  onClose,
  isDarkMode,
  rawCommandText,
  showToast,
}) => {
  const [config, setConfig] = useState<PrinterBridgeConfig>(() => loadBridgeConfig());
  const [commandPayload, setCommandPayload] = useState<string>(rawCommandText);
  const [connectionStatus, setConnectionStatus] = useState<"disconnected" | "connecting" | "connected" | "error">("disconnected");
  const [statusMessage, setStatusMessage] = useState<string>("Ready to connect to local thermal print daemon.");
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (rawCommandText) {
      setCommandPayload(rawCommandText);
    }
  }, [rawCommandText]);

  useEffect(() => {
    try {
      localStorage.setItem(PRINTER_BRIDGE_STORAGE_KEY, JSON.stringify(config));
    } catch {}
  }, [config]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (socketRef.current) {
        try {
          socketRef.current.close();
        } catch {}
      }
    };
  }, []);

  if (!isOpen) return null;

  const handleConnect = () => {
    const targetUrl = config.bridgeHost.trim();
    if (!isSafePrinterWebSocketUrl(targetUrl)) {
      setConnectionStatus("error");
      setStatusMessage("Invalid WebSocket URL. Must begin with ws:// or wss:// (e.g. ws://localhost:9100).");
      showToast("Invalid WebSocket URL (requires ws:// or wss://).");
      return;
    }

    setConnectionStatus("connecting");
    setStatusMessage(`Connecting to ${targetUrl}...`);
    try {
      if (socketRef.current) {
        socketRef.current.close();
      }
      const ws = new WebSocket(targetUrl);
      socketRef.current = ws;

      ws.onopen = () => {
        setConnectionStatus("connected");
        setStatusMessage("Successfully connected to local thermal printer bridge!");
        showToast("Connected to local thermal printer bridge!");
      };

      ws.onerror = () => {
        setConnectionStatus("error");
        setStatusMessage("Failed to connect. Ensure your local print daemon (e.g. QZ Tray or PrintNode WebSocket) is running.");
        showToast("Printer bridge connection failed.");
      };

      ws.onclose = () => {
        setConnectionStatus("disconnected");
        setStatusMessage("Printer bridge connection closed.");
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      setConnectionStatus("error");
      setStatusMessage(`Connection error: ${msg}`);
    }
  };

  const handleDisconnect = () => {
    if (socketRef.current) {
      try {
        socketRef.current.close();
      } catch {}
      socketRef.current = null;
    }
    setConnectionStatus("disconnected");
    setStatusMessage("Disconnected from thermal printer bridge.");
    showToast("Disconnected from printer bridge.");
  };

  const handleSendToPrinter = () => {
    if (!commandPayload.trim()) {
      showToast("No print commands to send.");
      return;
    }
    if (connectionStatus !== "connected" || !socketRef.current) {
      showToast("Printer bridge is not connected. Connect first.");
      return;
    }
    try {
      socketRef.current.send(commandPayload);
      showToast("🔥 Print commands dispatched to thermal printer successfully!");
      setStatusMessage(`Dispatched ${commandPayload.length} bytes to thermal printer at ${new Date().toLocaleTimeString()}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Dispatch error";
      showToast(`Failed to dispatch print command: ${msg}`);
      setStatusMessage(`Dispatch error: ${msg}`);
    }
  };

  const handleLanguageChange = (lang: "ZPL" | "TSPL") => {
    setConfig((prev) => ({ ...prev, printerLanguage: lang }));
    const skuMatch = commandPayload.match(/\^FD([^\^]+)\^FS/) || commandPayload.match(/BARCODE[^"]*"([^"]+)"/);
    const activeSku = skuMatch ? skuMatch[1] : "Barcoder-2026";
    if (lang === "TSPL") {
      setCommandPayload(`SIZE 50 mm, 25 mm\nGAP 3 mm, 0 mm\nCLS\nBARCODE 30,30,"128",60,1,0,2,2,"${activeSku}"\nPRINT 1,1`);
    } else {
      setCommandPayload(`^XA\n^PW400\n^LL200\n^FO20,20^A0N,24,24^FD${activeSku}^FS\n^FO20,55^BY2,2,80^BCN,80,Y,N,N^FD${activeSku}^FS\n^XZ`);
    }
  };

  const modalBg = isDarkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-900";
  const inputClass = `w-full px-3 py-2 rounded-xl border text-xs outline-none ${
    isDarkMode ? "bg-slate-950 border-slate-700 text-white" : "bg-slate-50 border-slate-300 text-slate-900"
  }`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Direct Thermal Printer Bridge"
    >
      <div
        className={`w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-2xl border p-4 sm:p-6 shadow-2xl space-y-4 ${modalBg}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-teal-600/15 border border-teal-500/30 flex items-center justify-center text-teal-500 shrink-0">
              <Printer className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-extrabold tracking-tight">Direct Thermal Printer Bridge</h2>
              <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                Send ZPL II or TSPL commands directly to your network or USB thermal printer via WebSocket daemon.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Thermal Printer Bridge Modal"
            title="Close (Esc)"
            className={`min-w-[44px] min-h-[44px] rounded-xl text-xs font-bold border flex items-center justify-center cursor-pointer shrink-0 transition-colors ${
              isDarkMode ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700" : "bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Language Toggle & Connection Bar */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Protocol:</span>
          {(["ZPL", "TSPL"] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => handleLanguageChange(lang)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                config.printerLanguage === lang
                  ? "bg-teal-600 border-teal-600 text-white"
                  : isDarkMode
                    ? "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                    : "bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {lang} {lang === "ZPL" ? "(Zebra / II)" : "(TSC / Thermal)"}
            </button>
          ))}
        </div>

        <div className={`p-3 rounded-xl border flex flex-wrap items-end justify-between gap-3 ${
          isDarkMode ? "bg-slate-950/60 border-slate-800" : "bg-slate-50 border-slate-200"
        }`}>
          <div className="space-y-1 min-w-0 flex-1">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400" htmlFor="bridge-host-input">
              Bridge Host / WebSocket URL
            </label>
            <input
              id="bridge-host-input"
              type="text"
              value={config.bridgeHost}
              onChange={(e) => setConfig((prev) => ({ ...prev, bridgeHost: e.target.value }))}
              placeholder="ws://localhost:9100"
              className={inputClass}
            />
          </div>

          <div className="flex items-end gap-2">
            {connectionStatus === "connected" ? (
              <button
                type="button"
                onClick={handleDisconnect}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <WifiOff className="w-4 h-4" />
                <span>Disconnect</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleConnect}
                disabled={connectionStatus === "connecting"}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                {connectionStatus === "connecting" ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Wifi className="w-4 h-4" />
                )}
                <span>{connectionStatus === "connecting" ? "Connecting..." : "Connect Bridge"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Status indicator */}
        <div className={`text-xs px-3 py-2 rounded-lg flex items-center gap-2 ${
          connectionStatus === "connected"
            ? "bg-emerald-500/15 text-emerald-500 border border-emerald-500/30"
            : connectionStatus === "error"
              ? "bg-rose-500/15 text-rose-500 border border-rose-500/30"
              : isDarkMode ? "bg-slate-950 text-slate-400 border border-slate-800" : "bg-slate-100 text-slate-600 border border-slate-200"
        }`}>
          {connectionStatus === "connected" ? <Check className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span className="truncate">{statusMessage}</span>
        </div>

        {/* Command Payload Editor */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400" htmlFor="thermal-command-payload">
              Thermal Command Payload ({config.printerLanguage})
            </label>
            <span className="text-[10px] font-mono text-slate-400">{commandPayload.length} chars</span>
          </div>
          <textarea
            id="thermal-command-payload"
            rows={7}
            value={commandPayload}
            onChange={(e) => setCommandPayload(e.target.value)}
            className={`w-full p-3 rounded-xl border font-mono text-xs outline-none resize-y ${
              isDarkMode ? "bg-slate-950 border-slate-700 text-teal-300" : "bg-slate-50 border-slate-300 text-slate-900"
            }`}
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className={`min-h-[40px] px-4 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
              isDarkMode ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700" : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
            }`}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSendToPrinter}
            disabled={connectionStatus !== "connected"}
            className="min-h-[40px] px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:opacity-50 text-white text-xs font-extrabold flex items-center gap-2 cursor-pointer shadow-md"
          >
            <Send className="w-4 h-4" />
            <span>Send to Thermal Printer</span>
          </button>
        </div>
      </div>
    </div>
  );
};
