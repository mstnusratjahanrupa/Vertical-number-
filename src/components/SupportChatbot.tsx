import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Download,
  MessageSquare,
  Send,
  X,
} from 'lucide-react';
import { OrderConfig } from '../types/order';
import { ActivePage } from './Header';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  actionType?: 'refund' | 'pdf' | 'whatsapp';
}

interface SupportChatbotProps {
  config: OrderConfig;
  totalPaidFormatted: string;
  countdownFormatted: string;
  whatsappHref: string;
  whatsappDisplay: string;
  onSelectPage: (page: ActivePage, anchorId?: string) => void;
  onDownloadReceipt: () => void;
}

const QUICK_PROMPTS = [
  'When will my number activate?',
  'How does the 24h refund work?',
  'Show my payment summary',
  'VirtuNum 5,000 Coins status',
  'Receiving VISA card details',
  'Support email & WhatsApp',
];

function buildBotReply(
  queryRaw: string,
  config: OrderConfig,
  totalPaidFormatted: string,
  countdownFormatted: string,
  whatsappDisplay: string
): { text: string; actionType?: 'refund' | 'pdf' | 'whatsapp' } {
  const q = queryRaw.toLowerCase().trim();

  if (
    /refund|guarantee|money back|return|issue|problem|রিফান্ড|গ্যারান্টি|সমস্যা|ফেরত/.test(
      q
    )
  ) {
    return {
      text:
        `100% Refund Guarantee: Your order (#${config.orderId}) is fully protected for ${totalPaidFormatted}. ` +
        `If you face any verification issue after receiving ${config.singaporeNumber}, email your supporting documents and issue details to ${config.supportEmail}. ` +
        `Our company commits to refunding 100% of ${totalPaidFormatted} within 24 hours of identifying the issue.`,
      actionType: 'refund',
    };
  }

  if (
    /time|hour|active|activation|deliver|countdown|when|koto|somoy|72|48|সময়|কখন|একটিভ|ডেলিভারি|ঘণ্টা/.test(
      q
    )
  ) {
    return {
      text:
        `Activation & Delivery Schedule: Your allocated Singapore number (${config.singaporeNumber}) will be emailed and activated within 72 hours (start: 09/12/2026 08:48, target: 12/12/2026 08:48 UTC+6). ` +
        `Current remaining UTC-synced countdown: ${countdownFormatted} (never resets on refresh). ` +
        `Your 5,000 Coins will also be credited to your VirtuNum App Wallet within 48–72 hours.`,
    };
  }

  if (/coin|virtunum|wallet|4469|5000|কয়েন|ওয়ালেট/.test(q)) {
    return {
      text:
        `VirtuNum Wallet Credit: All payments are complete, including the Tk 8,000.00 payment for 4,469 Coin unlock/purchase. ` +
        `5,000 Coins will be credited directly to your VirtuNum App Wallet within 48 to 72 hours.`,
    };
  }

  if (/card|visa|dbs|bank|monir|কার্ড|ব্যাংক|ভিসা/.test(q)) {
    return {
      text:
        `Company Receiving Card: ${config.receivingCard.bankName} (${config.receivingCard.networkLabel}) · ` +
        `Beneficiary: ${config.receivingCard.cardholderName} · ` +
        `Card Number: ${config.receivingCard.cardNumber} · Valid Thru: ${config.receivingCard.validThru}.`,
    };
  }

  if (
    /pay|payment|paid|due|balance|amount|receipt|pdf|invoice|tk|টাকা|পেমেন্ট|রসিদ|বকেয়া/.test(
      q
    )
  ) {
    return {
      text:
        `Verified Payment Summary (Paid in Full — Tk 0.00 Due):\n` +
        `1) Next Payment (4,469 Coin Unlock): Tk 8,000.00 (09/12/2026 08:48)\n` +
        `2) Previous Balance Settlement: Tk 2,650.79 (07/12/2026 12:30)\n` +
        `3) Initial Payment: Tk 2,500.00\n` +
        `Total Paid: ${totalPaidFormatted}. You can download your official PDF receipt in one click below.`,
      actionType: 'pdf',
    };
  }

  if (
    /number|singapore|phone|customer|passport|noman|nid|kyc|name|address|নাম্বার|পাসপোর্ট|কাস্টমার/.test(
      q
    )
  ) {
    return {
      text:
        `Allocated Number & Customer Info: ${config.singaporeNumber} (Singapore +65) is assigned to ${config.customer.fullName} ` +
        `(Nationality: ${config.customer.nationality}, Passport: ${config.customer.passportNumber}, Contact: ${config.customer.telephone}).`,
    };
  }

  if (
    /whatsapp|email|support|contact|help|inbox|imo|telegram|হোয়াটসঅ্যাপ|ইমেইল|সাপোর্ট|যোগাযোগ/.test(
      q
    )
  ) {
    return {
      text:
        `Official Support Channels:\n` +
        `• Support Email: ${config.supportEmail}\n` +
        `• Direct WhatsApp Inbox: ${whatsappDisplay}\n` +
        `Click below to open WhatsApp directly with your order reference.`,
      actionType: 'whatsapp',
    };
  }

  return {
    text:
      `Order #${config.orderId} (${config.singaporeNumber}) for ${config.customer.fullName} is Paid in Full (${totalPaidFormatted}, Tk 0.00 Due). ` +
      `5,000 Coins arrive in your VirtuNum Wallet within 48–72h, and your number activates within the locked 72h UTC countdown (${countdownFormatted} remaining). ` +
      `Ask me about activation time, 24h refund policy, payments, receiving VISA card, or support contact!`,
  };
}

export function SupportChatbot({
  config,
  totalPaidFormatted,
  countdownFormatted,
  whatsappHref,
  whatsappDisplay,
  onSelectPage,
  onDownloadReceipt,
}: SupportChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text:
        `Hello! I am the KrispCall Order Assistant for Order #${config.orderId} (${config.singaporeNumber}). ` +
        `Ask me about activation timing, 24-hour refund guarantee, payment ledger, receiving VISA card, or support contacts.`,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const sendQuestion = (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: 'user',
      text: trimmed,
    };

    const reply = buildBotReply(
      trimmed,
      config,
      totalPaidFormatted,
      countdownFormatted,
      whatsappDisplay
    );

    const botMsg: ChatMessage = {
      id: `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: 'bot',
      text: reply.text,
      actionType: reply.actionType,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  return (
    <div className="no-print fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
      {isOpen ? (
        <div
          className="w-[calc(100vw-2rem)] sm:w-[380px] max-h-[82vh] bg-white border border-slate-200 rounded-xl shadow-xl flex flex-col overflow-hidden"
          role="dialog"
          aria-label="Order Support Assistant"
        >
          {/* Chat Header */}
          <div className="px-4 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">
                Order Support Assistant
              </div>
              <div className="text-[11px] text-slate-300 font-mono truncate">
                Order #{config.orderId} · {config.singaporeNumber}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat assistant"
              className="p-1.5 text-slate-300 hover:text-white rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Question Chips */}
          <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendQuestion(prompt)}
                className="px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-white border border-slate-200 hover:border-teal-600 hover:text-teal-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F6F8FA] min-h-[260px] max-h-[360px]"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    msg.sender === 'user'
                      ? 'bg-teal-700 text-white font-medium'
                      : 'bg-white border border-slate-200 text-slate-800'
                  }`}
                >
                  {msg.text}

                  {msg.sender === 'bot' && msg.actionType === 'refund' && (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectPage('refund');
                        setIsOpen(false);
                      }}
                      className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-300 hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer"
                    >
                      <span>Open Refund &amp; Guarantee Page</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {msg.sender === 'bot' && msg.actionType === 'pdf' && (
                    <button
                      type="button"
                      onClick={onDownloadReceipt}
                      className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PDF Receipt</span>
                    </button>
                  )}

                  {msg.sender === 'bot' && msg.actionType === 'whatsapp' && (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg transition-colors"
                    >
                      <span>Open WhatsApp ({whatsappDisplay})</span>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about refund, 72h time, payment..."
              aria-label="Ask a question about your order"
              className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-700"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="p-2 text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-md transition-colors cursor-pointer whitespace-nowrap"
          aria-label="Open Order Support Chat"
        >
          <MessageSquare className="w-4 h-4 text-teal-400 shrink-0" />
          <span>Order Support Chat</span>
        </button>
      )}
    </div>
  );
}
