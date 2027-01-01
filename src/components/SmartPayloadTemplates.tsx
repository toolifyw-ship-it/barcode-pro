import React, { useState } from 'react';

export type TemplateMode = 'raw' | 'url' | 'wifi' | 'upi' | 'whatsapp' | 'vcard';

interface SmartPayloadTemplatesProps {
  isDarkMode: boolean;
  onApplyPayload: (payload: string, targetType?: string) => void;
}

export const SmartPayloadTemplates: React.FC<SmartPayloadTemplatesProps> = ({
  isDarkMode,
  onApplyPayload,
}) => {
  const [mode, setMode] = useState<TemplateMode>('raw');

  // Wi-Fi state
  const [wifiSsid, setWifiSsid] = useState<string>('');
  const [wifiPass, setWifiPass] = useState<string>('');
  const [wifiEnc, setWifiEnc] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');

  // UPI state
  const [upiId, setUpiId] = useState<string>('');
  const [upiName, setUpiName] = useState<string>('');
  const [upiAmount, setUpiAmount] = useState<string>('');

  // WhatsApp state
  const [waPhone, setWaPhone] = useState<string>('');
  const [waMessage, setWaMessage] = useState<string>('');

  // vCard state
  const [vcName, setVcName] = useState<string>('');
  const [vcPhone, setVcPhone] = useState<string>('');
  const [vcEmail, setVcEmail] = useState<string>('');
  const [vcOrg, setVcOrg] = useState<string>('');

  // Website URL state
  const [webUrl, setWebUrl] = useState<string>('https://');

  const escapeWifi = (val: string) => val.replace(/([\\;,:"])/g, '\\$1');

  const updateWifi = (ssid: string, pass: string, enc: 'WPA' | 'WEP' | 'nopass') => {
    if (!ssid.trim()) return;
    const payload = `WIFI:T:${enc};S:${escapeWifi(ssid.trim())};P:${enc === 'nopass' ? '' : escapeWifi(pass)};;`;
    onApplyPayload(payload, 'QR');
  };

  const updateUpi = (pa: string, pn: string, am: string) => {
    if (!pa.trim()) return;
    const params = new URLSearchParams();
    params.set('pa', pa.trim());
    if (pn.trim()) params.set('pn', pn.trim());
    if (am.trim() && !isNaN(Number(am)) && Number(am) > 0) {
      params.set('am', Number(am).toFixed(2));
    }
    params.set('cu', 'INR');
    onApplyPayload(`upi://pay?${params.toString()}`, 'QR');
  };

  const updateWhatsapp = (phone: string, msg: string) => {
    const cleanDigits = phone.replace(/[^\d]/g, '');
    if (!cleanDigits) return;
    const query = msg.trim() ? `?text=${encodeURIComponent(msg.trim())}` : '';
    onApplyPayload(`https://wa.me/${cleanDigits}${query}`, 'QR');
  };

  const updateVcard = (name: string, phone: string, email: string, org: string) => {
    if (!name.trim() && !phone.trim() && !email.trim()) return;
    const lines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${name.trim() || 'Business Contact'}`,
    ];
    if (org.trim()) lines.push(`ORG:${org.trim()}`);
    if (phone.trim()) lines.push(`TEL:${phone.trim()}`);
    if (email.trim()) lines.push(`EMAIL:${email.trim()}`);
    lines.push('END:VCARD');
    onApplyPayload(lines.join('\n'), 'QR');
  };

  const inputClass = `w-full min-w-0 px-3 py-2 rounded-lg border text-xs outline-none transition-colors ${
    isDarkMode
      ? 'bg-slate-950/80 border-slate-700 text-white placeholder-slate-500 focus:border-blue-500'
      : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-blue-500'
  }`;

  const tabs: { id: TemplateMode; label: string }[] = [
    { id: 'raw', label: 'SKU / Text' },
    { id: 'url', label: 'Website URL' },
    { id: 'wifi', label: 'Wi-Fi QR' },
    { id: 'upi', label: 'UPI Pay QR' },
    { id: 'whatsapp', label: 'WhatsApp QR' },
    { id: 'vcard', label: 'vCard Contact' },
  ];

  return (
    <div className="smart-payload-templates w-full max-w-full min-w-0 mb-2.5 space-y-2">
      {/* Segmented Smart Template Selector - Clean wrap across mobile, tablet, and desktop */}
      <div
        className={`flex flex-wrap items-center gap-1 p-1 rounded-xl border max-w-full min-w-0 ${
          isDarkMode ? 'bg-slate-900/70 border-slate-800' : 'bg-slate-100 border-slate-200'
        }`}
        role="tablist"
        aria-label="Quick Barcode & QR Payload Templates"
      >
        {tabs.map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setMode(tab.id);
                if (tab.id === 'url' && webUrl.length > 8) {
                  onApplyPayload(webUrl, 'QR');
                }
              }}
              className={`px-2.5 py-1.5 rounded-lg text-[10px] sm:text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-blue-600 text-white shadow-xs'
                  : isDarkMode
                    ? 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Contextual Builder Fields */}
      {mode === 'url' && (
        <div
          className={`p-3 rounded-xl border space-y-2 max-w-full min-w-0 ${
            isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <label htmlFor="smartWebUrlInput" className="block text-[10px] font-bold text-blue-500">
            Instant Website / Landing Page QR Builder
          </label>
          <input
            id="smartWebUrlInput"
            type="url"
            value={webUrl}
            onChange={(e) => {
              setWebUrl(e.target.value);
              if (e.target.value.trim()) onApplyPayload(e.target.value.trim(), 'QR');
            }}
            placeholder="https://yourstore.com"
            aria-label="Website URL for QR code"
            className={inputClass}
          />
        </div>
      )}

      {mode === 'wifi' && (
        <div
          className={`p-3 rounded-xl border space-y-2.5 max-w-full min-w-0 ${
            isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-[10px] font-bold text-blue-500">
              Guest Wi-Fi Auto-Connect QR (No Typing Password)
            </div>
            <button
              type="button"
              onClick={() => {
                setWifiSsid('Barcoder-Guest-WiFi');
                setWifiPass('Secure2026!');
                setWifiEnc('WPA');
                updateWifi('Barcoder-Guest-WiFi', 'Secure2026!', 'WPA');
              }}
              className="px-2.5 py-1 rounded-md bg-teal-600 hover:bg-teal-500 text-white font-bold text-[10px] flex items-center gap-1 cursor-pointer shadow-xs transition-all"
            >
              <span>⚡ Quick-Fill Wi-Fi Template</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <label htmlFor="smartWifiSsidInput" className="sr-only">Wi-Fi Network Name (SSID)</label>
            <input
              id="smartWifiSsidInput"
              type="text"
              value={wifiSsid}
              onChange={(e) => {
                setWifiSsid(e.target.value);
                updateWifi(e.target.value, wifiPass, wifiEnc);
              }}
              placeholder="Wi-Fi Network Name (SSID)"
              aria-label="Wi-Fi Network Name (SSID)"
              className={inputClass}
            />
            <label htmlFor="smartWifiPassInput" className="sr-only">Wi-Fi Password</label>
            <input
              id="smartWifiPassInput"
              type="text"
              value={wifiPass}
              disabled={wifiEnc === 'nopass'}
              onChange={(e) => {
                setWifiPass(e.target.value);
                updateWifi(wifiSsid, e.target.value, wifiEnc);
              }}
              placeholder={wifiEnc === 'nopass' ? 'Open Network' : 'Wi-Fi Password'}
              aria-label="Wi-Fi Password"
              className={inputClass}
            />
            <label htmlFor="smartWifiEncSelect" className="sr-only">Wi-Fi Security Type</label>
            <select
              id="smartWifiEncSelect"
              value={wifiEnc}
              onChange={(e) => {
                const nextEnc = e.target.value as 'WPA' | 'WEP' | 'nopass';
                setWifiEnc(nextEnc);
                updateWifi(wifiSsid, wifiPass, nextEnc);
              }}
              className={inputClass}
              aria-label="Wi-Fi Security Type"
            >
              <option value="WPA">WPA / WPA2 / WPA3</option>
              <option value="WEP">WEP</option>
              <option value="nopass">None (Open)</option>
            </select>
          </div>
        </div>
      )}

      {mode === 'upi' && (
        <div
          className={`p-3 rounded-xl border space-y-2.5 max-w-full min-w-0 ${
            isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="text-[10px] font-bold text-emerald-500">
            Instant UPI Merchant Payment QR (GPay • PhonePe • Paytm • BHIM)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <label htmlFor="smartUpiIdInput" className="sr-only">UPI ID</label>
            <input
              id="smartUpiIdInput"
              type="text"
              value={upiId}
              onChange={(e) => {
                setUpiId(e.target.value);
                updateUpi(e.target.value, upiName, upiAmount);
              }}
              placeholder="UPI ID (e.g. shop@okaxis)"
              aria-label="UPI ID"
              className={inputClass}
            />
            <label htmlFor="smartUpiNameInput" className="sr-only">Merchant or Payee Name</label>
            <input
              id="smartUpiNameInput"
              type="text"
              value={upiName}
              onChange={(e) => {
                setUpiName(e.target.value);
                updateUpi(upiId, e.target.value, upiAmount);
              }}
              placeholder="Merchant / Payee Name"
              aria-label="Merchant or Payee Name"
              className={inputClass}
            />
            <label htmlFor="smartUpiAmountInput" className="sr-only">UPI Amount in INR</label>
            <input
              id="smartUpiAmountInput"
              type="number"
              min="0"
              step="0.01"
              value={upiAmount}
              onChange={(e) => {
                setUpiAmount(e.target.value);
                updateUpi(upiId, upiName, e.target.value);
              }}
              placeholder="Amount ₹ (Optional)"
              aria-label="UPI Amount in INR"
              className={inputClass}
            />
          </div>
        </div>
      )}

      {mode === 'whatsapp' && (
        <div
          className={`p-3 rounded-xl border space-y-2.5 max-w-full min-w-0 ${
            isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="text-[10px] font-bold text-emerald-500">
            WhatsApp Direct Customer Chat QR
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <label htmlFor="smartWaPhoneInput" className="sr-only">WhatsApp Phone Number with Country Code</label>
            <input
              id="smartWaPhoneInput"
              type="tel"
              value={waPhone}
              onChange={(e) => {
                setWaPhone(e.target.value);
                updateWhatsapp(e.target.value, waMessage);
              }}
              placeholder="Phone w/ Country Code (e.g. 919876543210)"
              aria-label="WhatsApp Phone Number with Country Code"
              className={inputClass}
            />
            <label htmlFor="smartWaMessageInput" className="sr-only">WhatsApp Greeting Message</label>
            <input
              id="smartWaMessageInput"
              type="text"
              value={waMessage}
              onChange={(e) => {
                setWaMessage(e.target.value);
                updateWhatsapp(waPhone, e.target.value);
              }}
              placeholder="Pre-filled Greeting Message (Optional)"
              aria-label="WhatsApp Greeting Message"
              className={inputClass}
            />
          </div>
        </div>
      )}

      {mode === 'vcard' && (
        <div
          className={`p-3 rounded-xl border space-y-2.5 max-w-full min-w-0 ${
            isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="text-[10px] font-bold text-blue-500">
            Digital Business Card (vCard 3.0 Save-to-Contacts QR)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <label htmlFor="smartVcNameInput" className="sr-only">Contact Full Name</label>
            <input
              id="smartVcNameInput"
              type="text"
              value={vcName}
              onChange={(e) => {
                setVcName(e.target.value);
                updateVcard(e.target.value, vcPhone, vcEmail, vcOrg);
              }}
              placeholder="Full Name"
              aria-label="Contact Full Name"
              className={inputClass}
            />
            <label htmlFor="smartVcPhoneInput" className="sr-only">Mobile or Office Phone</label>
            <input
              id="smartVcPhoneInput"
              type="tel"
              value={vcPhone}
              onChange={(e) => {
                setVcPhone(e.target.value);
                updateVcard(vcName, e.target.value, vcEmail, vcOrg);
              }}
              placeholder="Mobile / Office Phone"
              aria-label="Mobile or Office Phone"
              className={inputClass}
            />
            <label htmlFor="smartVcEmailInput" className="sr-only">Email Address</label>
            <input
              id="smartVcEmailInput"
              type="email"
              value={vcEmail}
              onChange={(e) => {
                setVcEmail(e.target.value);
                updateVcard(vcName, vcPhone, e.target.value, vcOrg);
              }}
              placeholder="Email Address"
              aria-label="Email Address"
              className={inputClass}
            />
            <label htmlFor="smartVcOrgInput" className="sr-only">Company or Store Name</label>
            <input
              id="smartVcOrgInput"
              type="text"
              value={vcOrg}
              onChange={(e) => {
                setVcOrg(e.target.value);
                updateVcard(vcName, vcPhone, vcEmail, e.target.value);
              }}
              placeholder="Company / Store Name"
              aria-label="Company or Store Name"
              className={inputClass}
            />
          </div>
        </div>
      )}
    </div>
  );
};
