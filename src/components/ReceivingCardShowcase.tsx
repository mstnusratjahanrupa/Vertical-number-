import { useState } from 'react';
import { Check, Copy, CreditCard, ShieldCheck } from 'lucide-react';
import { ReceivingCardInfo } from '../types/order';

interface ReceivingCardShowcaseProps {
  card: ReceivingCardInfo;
}

export function ReceivingCardShowcase({ card }: ReceivingCardShowcaseProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyCardDetails = async () => {
    const summary = `${card.bankName} (${card.networkLabel}) | Cardholder: ${card.cardholderName} | Card: ${card.cardNumber} | Valid Thru: ${card.validThru}`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <section id="receiving-card" className="p-6 sm:p-8 border-t border-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Company Receiving Payment Card (Singapore)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Official Singapore-issued VISA card account receiving all customer settlements for this order
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{card.status}</span>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Clean Singapore Bank VISA Card Visual */}
        <div className="md:col-span-6">
          <div
            className="relative w-full aspect-[1.586/1] rounded-xl p-5 sm:p-6 text-white overflow-hidden select-none flex flex-col justify-between shadow-sm border border-slate-800/30"
            style={{
              background:
                'linear-gradient(135deg, #0F172A 0%, #1E293B 58%, #334155 100%)',
            }}
            aria-label={`${card.bankName} ${card.networkLabel} receiving card for ${card.cardholderName}`}
          >
            {/* Subtle crimson accent glow reflecting Singapore banking */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-16 w-52 h-52 rounded-full opacity-25"
              style={{
                background:
                  'radial-gradient(circle, rgba(239,51,64,0.85) 0%, rgba(239,51,64,0) 70%)',
              }}
            />

            {/* Top Row: Singapore Issuing Bank Branding */}
            <div className="relative flex items-start justify-between gap-3">
              <div className="text-[11px] font-medium text-slate-300">
                Singapore VISA · Receiving Account
              </div>
              <div className="flex items-center gap-2">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <circle cx="12" cy="12" r="10" fill="#EF3340" />
                  <path
                    d="M12 5L18 12L12 19L6 12L12 5Z"
                    fill="#FFFFFF"
                    fillOpacity="0.92"
                  />
                </svg>
                <span className="text-sm sm:text-base font-bold tracking-tight text-white">
                  DBS Singapore
                </span>
              </div>
            </div>

            {/* Middle Row: EMV Chip, Contactless & Singapore Flag Mark */}
            <div className="relative flex items-center justify-between gap-3 my-1">
              <div className="flex items-center gap-3">
                <svg
                  width="38"
                  height="28"
                  viewBox="0 0 38 28"
                  fill="none"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <rect
                    x="0.75"
                    y="0.75"
                    width="36.5"
                    height="26.5"
                    rx="4.25"
                    fill="#E2E8F0"
                    stroke="#94A3B8"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M12 1V27M26 1V27M1 10H12M1 18H12M26 10H37M26 18H37M12 14H26"
                    stroke="#64748B"
                    strokeWidth="1"
                  />
                </svg>

                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="text-white/90"
                >
                  <path
                    d="M8.5 16.5C10.2 14.2 10.2 9.8 8.5 7.5M12 19C14.7 15.2 14.7 8.8 12 5M15.5 21.5C19.2 16.3 19.2 7.7 15.5 2.5"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-200">
                <svg
                  width="20"
                  height="14"
                  viewBox="0 0 22 15"
                  className="rounded-[2px] border border-white/25 shrink-0"
                  aria-hidden="true"
                >
                  <rect width="22" height="7.5" fill="#EF3340" />
                  <rect y="7.5" width="22" height="7.5" fill="#FFFFFF" />
                  <circle cx="5.8" cy="3.8" r="2.3" fill="#FFFFFF" />
                  <circle cx="6.6" cy="3.8" r="1.9" fill="#EF3340" />
                </svg>
                <span>SG · SGD/BDT</span>
              </div>
            </div>

            {/* Card Number */}
            <div className="relative font-mono tabular-nums text-base sm:text-lg font-semibold tracking-wider text-white/95">
              {card.cardNumber}
            </div>

            {/* Bottom Row: Cardholder, Valid Thru & VISA */}
            <div className="relative flex items-end justify-between gap-3 pt-1">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[10px] text-slate-300 font-mono">
                  <span>VALID THRU</span>
                  <span className="text-xs font-semibold text-white tabular-nums">
                    {card.validThru}
                  </span>
                </div>
                <div className="text-xs sm:text-sm font-mono font-semibold tracking-wider text-white">
                  {card.cardholderName}
                </div>
              </div>

              <div className="text-xl sm:text-2xl font-extrabold italic tracking-tight text-white leading-none">
                VISA
              </div>
            </div>
          </div>
        </div>

        {/* Structured Receiving Card Metadata */}
        <div className="md:col-span-6 space-y-3">
          <div className="border border-slate-200 rounded-xl divide-y divide-slate-200 bg-slate-50/60 text-xs">
            <div className="flex items-center justify-between gap-3 px-4 py-2.5">
              <span className="text-slate-500 font-medium">Issuing Bank</span>
              <span className="font-semibold text-slate-900">{card.bankName}</span>
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-2.5">
              <span className="text-slate-500 font-medium">Country &amp; Network</span>
              <span className="font-semibold text-slate-900">{card.networkLabel}</span>
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-2.5">
              <span className="text-slate-500 font-medium">Beneficiary Name</span>
              <span className="font-mono font-semibold text-slate-900">
                {card.cardholderName}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-2.5">
              <span className="text-slate-500 font-medium">Receiving Card No.</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900">
                {card.cardNumber}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-2.5">
              <span className="text-slate-500 font-medium">Valid Thru</span>
              <span className="font-mono tabular-nums font-semibold text-slate-900">
                {card.validThru}
              </span>
            </div>
          </div>

          <div className="no-print flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <CreditCard className="w-3.5 h-3.5 text-slate-400" />
              <span>Included on official payment receipt</span>
            </span>

            <button
              type="button"
              onClick={handleCopyCardDetails}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-teal-700" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Card Info</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
