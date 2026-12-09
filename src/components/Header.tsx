export type ActivePage = 'overview' | 'refund';

interface HeaderProps {
  activePage: ActivePage;
  isDownloadingPdf: boolean;
  onSelectPage: (page: ActivePage, anchorId?: string) => void;
  onDownloadReceipt: () => void;
}

export function Header({
  activePage,
  isDownloadingPdf,
  onSelectPage,
  onDownloadReceipt,
}: HeaderProps) {
  return (
    <header className="no-print bg-white border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectPage('overview', 'order-summary')}
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 rounded cursor-pointer"
          aria-label="KrispCall SG Line Billing"
        >
          <img
            src="./assets/aistudio/Screenshot_20261208-224729_f3ddd266.jpg"
            alt="KrispCall"
            referrerPolicy="no-referrer"
            className="h-8 w-auto object-contain"
          />
        </button>

        <nav className="flex items-center gap-5 sm:gap-6 text-sm font-medium text-slate-600 overflow-x-auto">
          <button
            type="button"
            onClick={() => onSelectPage('overview', 'order-summary')}
            className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'overview' ? 'text-slate-900 font-semibold' : ''
            }`}
          >
            Order Summary
          </button>

          <button
            type="button"
            onClick={() => onSelectPage('overview', 'customer-profile')}
            className="hidden sm:inline-block hover:text-slate-900 hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Customer Info
          </button>

          <button
            type="button"
            onClick={() => onSelectPage('overview', 'payment-ledger')}
            className="hidden md:inline-block hover:text-slate-900 hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Payment List
          </button>

          <button
            type="button"
            onClick={() => onSelectPage('overview', 'receiving-card')}
            className="hidden lg:inline-block hover:text-slate-900 hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Receiving Card
          </button>

          <button
            type="button"
            onClick={() => onSelectPage('refund')}
            className={`hover:text-teal-800 hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'refund' ? 'text-teal-700 font-semibold underline' : ''
            }`}
          >
            Refund &amp; Guarantee
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onDownloadReceipt}
            disabled={isDownloadingPdf}
            className="px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-70 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            {isDownloadingPdf ? 'Generating...' : 'Download Receipt'}
          </button>
        </div>
      </div>
    </header>
  );
}
