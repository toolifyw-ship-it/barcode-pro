import React, { useState, useEffect, useRef } from "react";
import { Printer, Check, Wifi, WifiOff, AlertCircle, RefreshCw, Send } from "lucide-react";

const PRINTER_BRIDGE_STORAGE_KEY = "barcoderpro_printer_bridge_v1";

interface PrinterBridgeConfig {
  bridgeHost: string;
  printerLanguage: "ZPL" | "TSPL";
  autoConnect: boolean;
}

function loadBridgeConfig(): PrinterBridgeConfig {
  if (typeof window === "undefined") {
    return { bridgeHost: "ws://localhost:9100", printerLanguage: "ZPL", autoConnect: false };
  }
  try {
    const raw = localStorage.getItem(PRINTER_BRIDGE_STORAGE_KEY);
    if (!raw) return { bridgeHost: "ws://localhost:9100", printerLanguage: "ZPL", autoConnect: false };
    return JSON.parse(raw);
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
    setConnectionStatus("connecting");
    setStatusMessage(`Connecting to ${config.bridgeHost}...`);
    try {
      if (socketRef.current) {
        socketRef.current.close();
      }
      const ws = new WebSocket(config.bridgeHost);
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
    } catch (err: any) {
      setConnectionStatus("error");
      setStatusMessage(`Connection error: ${err.message || "Unknown error"}`);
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
    } catch (err: any) {
      showToast(`Failed to dispatch print command: ${err.message}`);
      setStatusMessage(`Dispatch error: ${err.message}`);
    }
  };

  const modalBg = isDarkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-900";
  const inputClass = `w-full px-3 py-2 rounded-xl border text-xs outline-none ${
    isDarkMode ? "bg-slate-950 border-slate-700 text-white" : "bg-slate-50 border-slate-300 text-slate-900"
  }`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in">
      <div className={`w-full max-w-xl rounded-2xl border p-5 sm:p-6 shadow-2xl space-y-4 ${modalBg}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-teal-600/15 border border-teal-500/30 flex items-center justify-center text-teal-500">
              <Printer className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold tracking-tight">Direct Thermal Printer Bridge</h2>
              <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                Send ZPL II or TSPL commands directly to your network or USB thermal printer via Web-Socket daemon.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
              isDarkMode ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700" : "bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200"
            }`}
          >
            Close
          </button>
        </div>

        {/* Connection Bar */}
        <div className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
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

          <div className="flex items-end gap-2 pt-5">
            {connectionStatus === "connected" ? (
              <button
                type="button"
                onClick={handleDisconnect}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <WifiOff className="w-4 h-4" />
                <span>Disconnect</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleConnect}
                disabled={connectionStatus === "connecting"}
                className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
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
            className={`px-4 py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
              isDarkMode ? "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700" : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
            }`}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSendToPrinter}
            disabled={connectionStatus !== "connected"}
            className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:opacity-50 text-white text-xs font-extrabold flex items-center gap-2 cursor-pointer shadow-md"
          >
            <Send className="w-4 h-4" />
            <span>Send to Thermal Printer</span>
          </button>
        </div>
      </div>
    </div>
  );
};
