import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Coins,
  Copy,
  Download,
  Globe,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { CustomerProfileSection } from './components/CustomerProfileSection';
import { ActivePage, Header } from './components/Header';
import { ReceivingCardShowcase } from './components/ReceivingCardShowcase';
import { SupportChatbot } from './components/SupportChatbot';
import { OrderConfig } from './types/order';
import { downloadOfficialPaymentReceiptPdf } from './utils/receiptPdf';

// Fixed International UTC-anchored timestamps (09/12/2026 08:48 UTC+6 -> +72 hours)
// Strictly locked to international UTC time and never resets or drifts on page refresh.
const COUNTDOWN_START_MS = Date.parse('2026-12-09T08:48:00+06:00');
const COUNTDOWN_END_MS = COUNTDOWN_START_MS + 72 * 3600 * 1000;

const WHATSAPP_DISPLAY = '+1 (302) 580-6728';
const WHATSAPP_DIGITS = '13025806728';

function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .16 5.33.16 11.9c0 2.1.55 4.15 1.59 5.96L0 24l6.33-1.66a11.87 11.87 0 0 0 5.73 1.46h.01c6.57 0 11.9-5.33 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42Zm-8.45 18.3h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.76.99 1-3.66-.24-.38a9.86 9.86 0 0 1-1.51-5.24c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.9 7c0 5.45-4.44 9.88-9.88 9.88Zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.06 2.87 1.21 3.07.15.2 2.09 3.19 5.06 4.47.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

const INITIAL_ORDER: OrderConfig = {
  orderId: 'SG-4508',
  singaporeNumber: '+65 8492 7104',
  accountHolder: 'MD NOMAN HOSSAN',
  serviceLabel: 'Singapore Virtual Number · Personal Allocation',
  unlockedCoins: 5000,
  supportEmail: 'support@virtunum.com',
  customer: {
    fullName: 'MD NOMAN HOSSAN',
    givenName: 'MD NOMAN',
    surname: 'HOSSAN',
    nationality: 'Bangladeshi (BGD)',
    passportNumber: 'A20861967',
    personalNumber: '7824814276',
    dateOfBirth: '24 Sep 2006',
    placeOfBirth: 'Cumilla',
    sex: 'M',
    dateOfIssue: '14 Nov 2025',
    dateOfExpiry: '13 Nov 2035',
    issuingAuthority: 'DIP/DHAKA',
    fatherName: 'MD ABDUL JALIL',
    motherName: 'RUMA',
    address: 'Sreehasho, Nangalkot, Jadda Bazar - 3582, Cumilla',
    telephone: '+8801764408331',
    portraitUrl: './assets/customer-portrait.jpg',
    kycStatus: 'Passport Verified',
  },
  receivingCard: {
    bankName: 'DBS Bank (Singapore)',
    networkLabel: 'VISA · Singapore',
    cardholderName: 'MD MONIR',
    cardNumber: '4514 8388 7016 8378',
    validThru: '12/30',
    status: 'Verified Singapore Receiving Account',
  },
  payments: [
    {
      id: 'coin-unlock-8000',
      title: 'Next Payment — 4,469 Coin Unlock / Purchase',
      subtitle: '5,000 Coins credited to VirtuNum App Wallet within 48-72 hours',
      timestamp: 'at 09/12/2026 08:48',
      amountBdt: 8000,
      status: 'Paid Successfully',
    },
    {
      id: 'balance-2650-79',
      title: 'Previous Balance Settlement (Balance Tk 2,650.79)',
      subtitle: 'Prior remaining balance settled in full',
      timestamp: 'at 07/12/2026 12:30',
      amountBdt: 2650.79,
      status: 'Paid Successfully',
    },
    {
      id: 'initial-2500',
      title: 'Initial Payment (Tk 2,500.00)',
      subtitle: 'Singapore virtual number reservation & personal allocation',
      timestamp: 'Verified Payment',
      amountBdt: 2500,
      status: 'Paid Successfully',
    },
  ],
};

function formatTk(amount: number): string {
  return `Tk ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatCountdown(secondsLeft: number): string {
  const hrs = Math.floor(secondsLeft / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);
  const secs = secondsLeft % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
}

function formatUtcClock(ms: number): string {
  const d = new Date(ms);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const min = String(d.getUTCMinutes()).padStart(2, '0');
  const sec = String(d.getUTCSeconds()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}:${sec} UTC`;
}

export default function App() {
  const [config] = useState<OrderConfig>(INITIAL_ORDER);
  const [activePage, setActivePage] = useState<ActivePage>('overview');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [numberCopied, setNumberCopied] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [receiptDownloaded, setReceiptDownloaded] = useState(false);

  // Verification Support / Refund Request form state
  const [userEmail, setUserEmail] = useState('');
  const [docReference, setDocReference] = useState(
    `Passport #${INITIAL_ORDER.customer.passportNumber}`
  );
  const [issueDetails, setIssueDetails] = useState('');
  const [refundError, setRefundError] = useState('');
  const [refundSubmitted, setRefundSubmitted] = useState(false);

  useEffect(() => {
    const syncClock = () => setNowMs(Date.now());
    const timer = window.setInterval(syncClock, 500);
    document.addEventListener('visibilitychange', syncClock);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', syncClock);
    };
  }, []);

  const secondsLeft = Math.max(0, Math.floor((COUNTDOWN_END_MS - nowMs) / 1000));
  const totalWindowSeconds = 72 * 3600;
  const elapsedSeconds = Math.min(
    totalWindowSeconds,
    Math.max(0, Math.floor((nowMs - COUNTDOWN_START_MS) / 1000))
  );
  const elapsedPercent = Math.min(
    100,
    Math.max(0, Math.round((elapsedSeconds / totalWindowSeconds) * 100))
  );

  const totalPaid = config.payments.reduce((sum, item) => sum + item.amountBdt, 0);

  const handleSelectPage = (page: ActivePage, anchorId?: string) => {
    setActivePage(page);
    if (anchorId && page === 'overview') {
      setTimeout(() => {
        document.getElementById(anchorId)?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(config.singaporeNumber);
      setNumberCopied(true);
      setTimeout(() => setNumberCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(config.supportEmail);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownloadPdfReceipt = async () => {
    if (isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    try {
      await downloadOfficialPaymentReceiptPdf(config);
      setReceiptDownloaded(true);
      setTimeout(() => setReceiptDownloaded(false), 2400);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleRefundSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userEmail.trim() || !userEmail.includes('@')) {
      setRefundError('Please enter a valid email address.');
      return;
    }
    if (issueDetails.trim().length < 10) {
      setRefundError(
        'Please provide detailed information about your verification issue and attached documents.'
      );
      return;
    }
    setRefundError('');
    setRefundSubmitted(true);
  };

  const mailtoSubject = encodeURIComponent(
    `Verification Support / 24h Refund Request — Order #${config.orderId} (${config.customer.fullName})`
  );
  const mailtoBody = encodeURIComponent(
    `Order ID: #${config.orderId}\nCustomer Name: ${config.customer.fullName}\nPassport Number: ${config.customer.passportNumber}\nAllocated Number: ${config.singaporeNumber}\nTotal Paid: ${formatTk(totalPaid)}\nReceiving Card: ${config.receivingCard.bankName} (${config.receivingCard.cardNumber})\nCustomer Email: ${userEmail || 'N/A'}\nDocuments Reference: ${docReference || 'Attached in email'}\n\nIssue Details:\n${issueDetails || 'Please review my verification request.'}`
  );
  const mailtoHref = `mailto:${config.supportEmail}?subject=${mailtoSubject}&body=${mailtoBody}`;
  const whatsappText = encodeURIComponent(
    `Hello Support, I am contacting regarding Order #${config.orderId} (${config.customer.fullName}, ${config.singaporeNumber}).`
  );
  const whatsappHref = `https://wa.me/${WHATSAPP_DIGITS}?text=${whatsappText}`;

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FA] text-slate-900">
      <Header
        activePage={activePage}
        isDownloadingPdf={isDownloadingPdf}
        onSelectPage={handleSelectPage}
        onDownloadReceipt={handleDownloadPdfReceipt}
      />

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activePage === 'overview' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Order Summary, Customer Passport KYC, Payment List & Receiving Card */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
              {/* Primary Order Header */}
              <section id="order-summary" className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                    <span className="font-mono text-slate-700">
                      Order #{config.orderId}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{config.serviceLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-teal-700 font-semibold">
                      Paid in Full
                    </span>
                  </div>

                  <img
                    src="./assets/aistudio/Screenshot_20261208-224729_f3ddd266.jpg"
                    alt="KrispCall Company Logo"
                    referrerPolicy="no-referrer"
                    className="h-7 w-auto object-contain shrink-0"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3.5">
                    <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                      {config.singaporeNumber}
                    </h1>
                    <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
                      <svg
                        width="22"
                        height="15"
                        viewBox="0 0 22 15"
                        className="rounded-[2px] border border-slate-200 shrink-0"
                        aria-hidden="true"
                      >
                        <rect width="22" height="7.5" fill="#EF3340" />
                        <rect y="7.5" width="22" height="7.5" fill="#FFFFFF" />
                        <circle cx="5.8" cy="3.8" r="2.3" fill="#FFFFFF" />
                        <circle cx="6.6" cy="3.8" r="1.9" fill="#EF3340" />
                      </svg>
                      <span>Singapore (+65)</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyNumber}
                    className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {numberCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-teal-700" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Number</span>
                      </>
                    )}
                  </button>
                </div>

                {/* VirtuNum Wallet 5,000 Coins 48-72h Notice */}
                <div className="mt-5 bg-teal-50/75 border border-teal-300 rounded-xl p-5 flex items-start gap-3.5">
                  <Coins className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
                  <div className="space-y-1.5">
                    <h2 className="text-sm sm:text-base font-bold text-teal-950 text-balance">
                      All Payments Completed — 5,000 Coins Credited to VirtuNum Wallet Within 48-72 Hours
                    </h2>
                    <p className="text-xs sm:text-sm text-teal-900/90 leading-relaxed">
                      All payments for{' '}
                      <strong>{config.customer.fullName}</strong> have been settled in full. Within the next{' '}
                      <strong>48 to 72 hours</strong>,{' '}
                      <strong className="font-mono">5,000 Coins</strong> will be added to your VirtuNum App Wallet, and your allocated Singapore number{' '}
                      <strong className="font-mono">{config.singaporeNumber}</strong> will be delivered to your email address and successfully activated.
                    </p>
                  </div>
                </div>
              </section>

              {/* 4-Column Metric Strip */}
              <section
                aria-label="Order financial summary"
                className="grid grid-cols-2 sm:grid-cols-4 border-t border-b border-slate-200 divide-y sm:divide-y-0 sm:divide-x divide-slate-200"
              >
                <div className="p-5 sm:p-6">
                  <div className="text-xs font-medium text-slate-500">
                    VirtuNum Wallet
                  </div>
                  <div className="mt-1.5 text-xl sm:text-2xl font-bold text-slate-900 font-mono tabular-nums">
                    5,000
                  </div>
                  <div className="mt-1 text-xs text-teal-700 font-medium">
                    Coins in 48-72h
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="text-xs font-medium text-slate-500">
                    Total Paid
                  </div>
                  <div className="mt-1.5 text-xl sm:text-2xl font-bold text-teal-700 font-mono tabular-nums">
                    {formatTk(totalPaid)}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 tabular-nums">
                    3 Verified Payments
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="text-xs font-medium text-slate-500">
                    Balance Due
                  </div>
                  <div className="mt-1.5 text-xl sm:text-2xl font-bold text-teal-700 font-mono tabular-nums">
                    Tk 0.00
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    Settled in Full
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="text-xs font-medium text-slate-500">
                    72-Hour Window
                  </div>
                  <div className="mt-1.5 text-xl sm:text-2xl font-bold text-slate-900 font-mono tabular-nums">
                    {formatCountdown(secondsLeft)}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    Synced to UTC
                  </div>
                </div>
              </section>

              {/* Verified Customer Passport Information & Portrait */}
              <CustomerProfileSection customer={config.customer} />

              {/* Verified Payment List */}
              <section id="payment-ledger" className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Verified Payment List
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Complete record of verified installments, timestamps, and settlement totals
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-teal-700 font-mono tabular-nums">
                    100% Paid · Tk 0.00 Due
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                        <th className="py-2.5 text-left">Payment Description</th>
                        <th className="py-2.5 text-left">Timestamp</th>
                        <th className="py-2.5 text-left">Status</th>
                        <th className="py-2.5 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {config.payments.map((payment) => (
                        <tr key={payment.id}>
                          <td className="py-4 pr-4">
                            <div className="font-semibold text-slate-900">
                              {payment.title}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              {payment.subtitle}
                            </div>
                          </td>
                          <td className="py-4 pr-4 text-xs text-slate-600 font-mono tabular-nums whitespace-nowrap">
                            {payment.timestamp}
                          </td>
                          <td className="py-4 pr-4 text-xs font-semibold text-teal-700 whitespace-nowrap">
                            {payment.status}
                          </td>
                          <td className="py-4 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                            {formatTk(payment.amountBdt)}
                          </td>
                        </tr>
                      ))}

                      <tr className="bg-slate-50/70">
                        <td colSpan={3} className="py-4 pr-4 font-bold text-slate-900">
                          Total Amount Paid
                        </td>
                        <td className="py-4 text-right font-mono tabular-nums font-bold text-teal-700 text-base whitespace-nowrap">
                          {formatTk(totalPaid)}
                        </td>
                      </tr>

                      <tr>
                        <td colSpan={3} className="py-3.5 pr-4 font-semibold text-slate-700">
                          Remaining Balance Due
                        </td>
                        <td className="py-3.5 text-right font-mono tabular-nums font-bold text-teal-700 whitespace-nowrap">
                          Tk 0.00
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Company Receiving Payment Card */}
              <ReceivingCardShowcase card={config.receivingCard} />
            </div>

            {/* Right Column: Fixed 72h International UTC Countdown, Support Email, Guarantee & 1-Click PDF Receipt */}
            <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200">
              {/* Fixed 72-Hour International Time Countdown */}
              <section className="p-6 sm:p-7 space-y-4">
                <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
                  <span className="inline-flex items-center gap-1.5 text-slate-700 font-semibold">
                    <Globe className="w-3.5 h-3.5 text-teal-700" />
                    International Time (72-Hour Countdown)
                  </span>
                  <span className="font-mono tabular-nums text-teal-700 font-semibold">
                    {elapsedPercent}% Elapsed
                  </span>
                </div>

                <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/80 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-teal-700" />
                      <span>Remaining 72-Hour Window</span>
                    </div>
                    <span className="text-xs font-mono text-slate-500">
                      Locked · Non-Resetting
                    </span>
                  </div>

                  <div className="text-3xl sm:text-4xl font-bold font-mono tabular-nums text-slate-900 tracking-tight">
                    {formatCountdown(secondsLeft)}
                  </div>

                  <div
                    className="h-2 w-full bg-slate-200 rounded-sm overflow-hidden"
                    role="progressbar"
                    aria-valuenow={elapsedPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="h-full bg-teal-700"
                      style={{ width: `${Math.max(4, 100 - elapsedPercent)}%` }}
                    />
                  </div>

                  <div className="pt-1 space-y-1 text-xs text-slate-600 font-mono tabular-nums">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Start (UTC+6):</span>
                      <span className="font-semibold text-slate-800">09/12/2026 08:48</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Target (+72h):</span>
                      <span className="font-semibold text-slate-800">12/12/2026 08:48</span>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200">
                      <span className="text-slate-500">Intl. Clock:</span>
                      <span className="text-teal-800 font-medium">{formatUtcClock(nowMs)}</span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed">
                  This 72-hour countdown follows international UTC time strictly and will never reset, speed up, or change upon page refresh.
                </p>
              </section>

              {/* Support Email Box */}
              <section className="p-6 sm:p-7 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <Mail className="w-4 h-4 text-teal-700" />
                  <span>Official Support Email</span>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500">
                      Customer Support &amp; Verification Desk
                    </div>
                    <a
                      href={mailtoHref}
                      className="text-sm sm:text-base font-bold font-mono text-teal-700 hover:underline underline-offset-4 break-all"
                    >
                      {config.supportEmail}
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {emailCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-teal-700" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>
                </div>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="no-print w-full inline-flex items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-xl transition-colors duration-150"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <WhatsAppIcon className="w-4 h-4 shrink-0" />
                    <span>Open WhatsApp Inbox</span>
                  </span>
                  <span className="font-mono text-xs font-medium text-emerald-50 tabular-nums">
                    {WHATSAPP_DISPLAY}
                  </span>
                </a>
              </section>

              {/* 100% Refund Guarantee CTA & 1-Click PDF Receipt Download */}
              <section className="p-6 sm:p-7 space-y-4">
                <div className="bg-emerald-50/75 border border-emerald-300 rounded-xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-emerald-950">
                    <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>100% Delivery &amp; 24-Hour Refund Guarantee</span>
                  </div>
                  <p className="text-xs text-emerald-900 leading-relaxed">
                    Your allocated number will be emailed and activated within 72 hours. If any verification issue arises after delivery, we guarantee a 100% refund within 24 hours of identifying the issue.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelectPage('refund')}
                    className="no-print inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:text-emerald-950 hover:underline underline-offset-4 cursor-pointer pt-1"
                  >
                    <span>Open Full Refund &amp; Guarantee Page</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="no-print flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadPdfReceipt}
                    disabled={isDownloadingPdf}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-70 rounded-lg transition-colors duration-150 cursor-pointer"
                  >
                    {receiptDownloaded ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Official Receipt Downloaded (PDF)</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span>
                          {isDownloadingPdf
                            ? 'Generating PDF Receipt...'
                            : 'Download Official Payment Receipt (PDF)'}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </section>
            </aside>
          </div>
        ) : (
          /* Dedicated 100% Refund & Delivery Guarantee Page */
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="no-print flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => handleSelectPage('overview')}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Order &amp; Payment Summary</span>
              </button>

              <span className="text-xs font-mono text-slate-500">
                Order #{config.orderId} · {config.customer.fullName} · Protected{' '}
                {formatTk(totalPaid)}
              </span>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200">
              {/* Refund Page Hero Guarantee */}
              <section className="p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs font-semibold text-teal-700">
                    100% Assurance · Delivery &amp; Refund Commitment
                  </div>
                  <img
                    src="./assets/aistudio/Screenshot_20261208-224729_f3ddd266.jpg"
                    alt="KrispCall"
                    referrerPolicy="no-referrer"
                    className="h-6 w-auto object-contain"
                  />
                </div>

                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
                  100% Guaranteed Delivery &amp; 24-Hour Full Refund Protection
                </h1>

                <div className="bg-emerald-50/80 border border-emerald-300 rounded-xl p-5 sm:p-6 space-y-3">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
                    <div className="space-y-3 text-sm sm:text-base text-emerald-950 leading-relaxed">
                      <p className="font-medium">
                        Rest assured with complete peace of mind—all valid requests for{' '}
                        <strong>{config.customer.fullName}</strong> (Passport{' '}
                        <strong className="font-mono">{config.customer.passportNumber}</strong>) will be fulfilled, and within the next{' '}
                        <strong>72 hours</strong> your allocated Singapore virtual number (
                        <strong className="font-mono">{config.singaporeNumber}</strong>) will be sent to your email address and successfully activated, along with{' '}
                        <strong className="font-mono">5,000 Coins</strong> credited to your VirtuNum App Wallet within <strong>48 to 72 hours</strong>.
                      </p>
                      <p>
                        If you encounter any verification issue after receiving the number, please email the required supporting documents along with a detailed explanation of the problem to{' '}
                        <strong className="font-mono">{config.supportEmail}</strong>. Our company is strictly committed to refunding{' '}
                        <strong>100% of your paid amount (<span className="font-mono">{formatTk(totalPaid)}</span>)</strong> within{' '}
                        <strong>24 hours</strong> of identifying the issue. Thank you.
                      </p>
                    </div>
                  </div>
                </div>

                {/* 3 Guarantee Facts */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                  <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/60">
                    <div className="text-xs font-medium text-slate-500">72-Hour Delivery</div>
                    <div className="mt-1 text-lg font-bold font-mono text-slate-900 tabular-nums">
                      {formatCountdown(secondsLeft)}
                    </div>
                    <div className="mt-1 text-xs text-slate-600">
                      Number emailed &amp; activated in 72h
                    </div>
                  </div>

                  <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/60">
                    <div className="text-xs font-medium text-slate-500">VirtuNum Wallet</div>
                    <div className="mt-1 text-lg font-bold font-mono text-teal-700 tabular-nums">
                      5,000 Coins
                    </div>
                    <div className="mt-1 text-xs text-slate-600">
                      Added to Wallet within 48-72 hours
                    </div>
                  </div>

                  <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/60">
                    <div className="text-xs font-medium text-slate-500">24-Hour Refund</div>
                    <div className="mt-1 text-lg font-bold font-mono text-emerald-700 tabular-nums">
                      {formatTk(totalPaid)}
                    </div>
                    <div className="mt-1 text-xs text-slate-600">
                      100% refund within 24h of issue review
                    </div>
                  </div>
                </div>
              </section>

              {/* Official Support Email & Refund Request Composer */}
              <section className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                <div className="md:col-span-5 space-y-4">
                  <h2 className="text-base font-semibold text-slate-900">
                    Support &amp; Refund Desk
                  </h2>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    For verification assistance or a 24-hour refund claim, email your supporting documents and issue details to:
                  </p>

                  <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                      <Mail className="w-4 h-4 text-teal-700" />
                      <span>Official Support Email</span>
                    </div>
                    <div className="text-base font-bold font-mono text-teal-700 break-all">
                      {config.supportEmail}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      >
                        {emailCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-teal-700" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Email</span>
                          </>
                        )}
                      </button>

                      <a
                        href={mailtoHref}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Email Directly</span>
                      </a>
                    </div>
                  </div>

                  <div className="border border-emerald-200 rounded-xl p-4 bg-emerald-50/70 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-emerald-950">
                      <span>Direct WhatsApp Support</span>
                      <span className="font-mono tabular-nums text-emerald-800">
                        {WHATSAPP_DISPLAY}
                      </span>
                    </div>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg transition-colors"
                    >
                      <WhatsAppIcon className="w-4 h-4 shrink-0" />
                      <span>Chat on WhatsApp ({WHATSAPP_DISPLAY})</span>
                    </a>
                  </div>

                  <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/70 text-xs space-y-1">
                    <div className="font-semibold text-slate-800">
                      Verified Receiving Card on File
                    </div>
                    <div className="text-slate-600">
                      {config.receivingCard.bankName} ({config.receivingCard.networkLabel})
                    </div>
                    <div className="font-mono text-slate-700">
                      {config.receivingCard.cardholderName} · {config.receivingCard.cardNumber}
                    </div>
                  </div>
                </div>

                <form onSubmit={handleRefundSubmit} className="md:col-span-7 space-y-4">
                  <h2 className="text-base font-semibold text-slate-900">
                    Submit Verification Support / Refund Request
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="refund-email"
                        className="block text-xs font-medium text-slate-700 mb-1.5"
                      >
                        Your Email Address
                      </label>
                      <input
                        id="refund-email"
                        type="email"
                        placeholder="you@example.com"
                        value={userEmail}
                        onChange={(e) => setUserEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-700"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="doc-ref"
                        className="block text-xs font-medium text-slate-700 mb-1.5"
                      >
                        Supporting Document Reference
                      </label>
                      <input
                        id="doc-ref"
                        type="text"
                        placeholder="Passport / NID / Screenshot"
                        value={docReference}
                        onChange={(e) => setDocReference(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-700"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="issue-details"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Detailed Issue Description
                    </label>
                    <textarea
                      id="issue-details"
                      rows={4}
                      placeholder="Describe any verification issue encountered after receiving your number..."
                      value={issueDetails}
                      onChange={(e) => setIssueDetails(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-700"
                    />
                  </div>

                  {refundError && (
                    <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {refundError}
                    </p>
                  )}

                  {refundSubmitted && (
                    <div className="bg-teal-50 border border-teal-300 rounded-xl p-4 space-y-2 text-xs text-teal-950">
                      <div className="flex items-center gap-2 font-bold">
                        <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />
                        <span>Request Prepared — 24-Hour Refund Protection Active</span>
                      </div>
                      <p className="text-teal-900 leading-relaxed">
                        Please attach your required documents and send this message to{' '}
                        <a
                          href={mailtoHref}
                          className="font-mono font-bold underline underline-offset-4"
                        >
                          {config.supportEmail}
                        </a>
                        . A 100% refund of {formatTk(totalPaid)} is guaranteed within 24 hours of identifying the issue.
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
                    >
                      Prepare Support Request
                    </button>

                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                    >
                      <Mail className="w-4 h-4" />
                      <span>Open in Email App</span>
                    </a>
                  </div>
                </form>
              </section>
            </div>
          </div>
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>
            KrispCall · Order <span className="font-mono">#{config.orderId}</span> ·{' '}
            {config.customer.fullName} · Support:{' '}
            <a
              href={`mailto:${config.supportEmail}`}
              className="font-mono text-slate-700 hover:underline underline-offset-4"
            >
              {config.supportEmail}
            </a>{' '}
            ·{' '}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-emerald-700 hover:underline underline-offset-4"
            >
              WhatsApp: {WHATSAPP_DISPLAY}
            </a>
          </span>
        </div>
      </footer>

      <SupportChatbot
        config={config}
        totalPaidFormatted={formatTk(totalPaid)}
        countdownFormatted={formatCountdown(secondsLeft)}
        whatsappHref={whatsappHref}
        whatsappDisplay={WHATSAPP_DISPLAY}
        onSelectPage={handleSelectPage}
        onDownloadReceipt={handleDownloadPdfReceipt}
      />
    </div>
  );
}
