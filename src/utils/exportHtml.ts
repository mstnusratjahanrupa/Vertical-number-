import { OrderConfig } from '../types/order';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatTk(amount: number): string {
  return `Tk ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function generateStandaloneHtml(config: OrderConfig): string {
  const orderId = escapeHtml(config.orderId);
  const sgNumber = escapeHtml(config.singaporeNumber);
  const serviceLabel = escapeHtml(config.serviceLabel);
  const supportEmail = escapeHtml(config.supportEmail);
  const cust = config.customer;
  const cardBank = escapeHtml(config.receivingCard.bankName);
  const cardNetwork = escapeHtml(config.receivingCard.networkLabel);
  const cardHolder = escapeHtml(config.receivingCard.cardholderName);
  const cardNumber = escapeHtml(config.receivingCard.cardNumber);
  const cardExpiry = escapeHtml(config.receivingCard.validThru);
  const totalPaid = config.payments.reduce((sum, item) => sum + item.amountBdt, 0);
  const totalPaidFormatted = formatTk(totalPaid);

  const startMs = Date.parse('2026-12-09T08:48:00+06:00');
  const endMs = startMs + 72 * 3600 * 1000;
  const initSecs = Math.max(0, Math.floor((endMs - Date.now()) / 1000));
  const initH = String(Math.floor(initSecs / 3600)).padStart(2, '0');
  const initM = String(Math.floor((initSecs % 3600) / 60)).padStart(2, '0');
  const initS = String(initSecs % 60).padStart(2, '0');

  const paymentRowsHtml = config.payments
    .map(
      (p) => `
              <tr>
                <td>
                  <div style="font-weight:600; color:#0F172A;">${escapeHtml(p.title)}</div>
                  <div style="font-size:12px; color:#64748B;">${escapeHtml(p.subtitle)}</div>
                </td>
                <td class="mono" style="font-size:12px; color:#475569; white-space:nowrap;">${escapeHtml(p.timestamp)}</td>
                <td style="font-size:12px; font-weight:600; color:#0F766E; white-space:nowrap;">${escapeHtml(p.status)}</td>
                <td class="right mono" style="font-weight:600; white-space:nowrap;">${formatTk(p.amountBdt)}</td>
              </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Order ${orderId} — ${escapeHtml(cust.fullName)} · Paid in Full</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    :root {
      --bg: #F6F8FA;
      --surface: #FFFFFF;
      --border: #E2E8F0;
      --text: #0F172A;
      --muted: #475569;
      --subtle: #64748B;
      --accent: #0F766E;
      --accent-dark: #115E59;
      --teal-bg: #F0FDFA;
      --teal-border: #99F6E4;
      --teal-text: #115E59;
    }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--text);
      font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
      line-height: 1.55;
      -webkit-font-smoothing: antialiased;
    }
    .mono {
      font-family: "JetBrains Mono", ui-monospace, monospace;
      font-variant-numeric: tabular-nums;
    }
    .container {
      max-width: 1120px;
      margin: 0 auto;
      padding: 32px 20px 56px;
    }
    .topbar {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }
    .topbar-inner {
      max-width: 1120px;
      margin: 0 auto;
      padding: 16px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
    }
    .grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 24px;
      align-items: start;
    }
    @media (min-width: 900px) {
      .grid { grid-template-columns: 7fr 5fr; }
    }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      overflow: hidden;
    }
    .section {
      padding: 26px 28px;
      border-bottom: 1px solid var(--border);
    }
    .section:last-child { border-bottom: none; }
    .meta-line {
      font-size: 13px;
      color: var(--subtle);
      margin-bottom: 10px;
    }
    .phone-display {
      font-size: clamp(26px, 3.6vw, 36px);
      font-weight: 700;
      letter-spacing: -0.02em;
      margin: 0;
    }
    .notice-teal {
      background: var(--teal-bg);
      border: 1px solid var(--teal-border);
      border-radius: 10px;
      padding: 18px 20px;
      color: var(--teal-text);
    }
    .notice-emerald {
      background: #ECFDF5;
      border: 1px solid #6EE7B7;
      border-radius: 10px;
      padding: 18px 20px;
      color: #064E3B;
    }
    .table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
    }
    .table th {
      text-align: left;
      font-size: 12px;
      font-weight: 600;
      color: var(--subtle);
      padding: 10px 8px 10px 0;
      border-bottom: 1px solid var(--border);
    }
    .table th.right, .table td.right { text-align: right; padding-right: 0; }
    .table td {
      padding: 14px 8px 14px 0;
      border-bottom: 1px solid var(--border);
      color: var(--text);
    }
    .table tr:last-child td { border-bottom: none; }
    .btn-primary {
      display: inline-block;
      width: 100%;
      text-align: center;
      background: var(--accent);
      color: #FFFFFF;
      font-weight: 600;
      font-size: 14px;
      padding: 12px 20px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
    }
    .btn-primary:hover { background: var(--accent-dark); }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <span style="display:inline-flex;align-items:center;gap:10px;">
        <img src="./assets/aistudio/Screenshot_20261208-224729_f3ddd266.jpg" alt="KrispCall" style="height:28px;width:auto;object-fit:contain;" />
      </span>
      <span class="meta-line mono" style="margin:0;">Order ${orderId} · ${escapeHtml(cust.fullName)} · ${totalPaidFormatted} Paid</span>
    </div>
  </header>

  <main class="container">
    <div class="grid">
      <div class="card">
        <div class="section">
          <div class="meta-line">
            <span>Order #${orderId}</span> · <span>${serviceLabel}</span> · <strong style="color:#0F766E;">Paid in Full</strong>
          </div>
          <h1 class="phone-display mono">${sgNumber}</h1>
          <div class="notice-teal" style="margin-top:16px;">
            <strong style="display:block; margin-bottom:4px;">All Payments Completed — 5,000 Coins Credited to VirtuNum Wallet Within 48-72 Hours</strong>
            <span style="font-size:13px;">
              All payments have been settled in full. Within the next 48 to 72 hours, 5,000 Coins will be added to your VirtuNum App Wallet and your allocated Singapore number will be delivered to your email and activated.
            </span>
          </div>
        </div>

        <div class="section">
          <h2 style="margin:0 0 14px; font-size:16px;">Verified Customer Information</h2>
          <div style="display:flex; gap:18px; align-items:flex-start; flex-wrap:wrap;">
            <img src="${escapeHtml(cust.portraitUrl)}" alt="${escapeHtml(cust.fullName)}" style="width:96px; height:112px; object-fit:cover; border-radius:10px; border:1px solid #E2E8F0;" />
            <div style="flex:1; min-width:220px; font-size:13px;">
              <div style="font-size:16px; font-weight:700; color:#0F172A; margin-bottom:4px;">${escapeHtml(cust.fullName)}</div>
              <div style="color:#64748B; margin-bottom:8px;">${escapeHtml(cust.nationality)} · Passport: <strong class="mono" style="color:#0F172A;">${escapeHtml(cust.passportNumber)}</strong> · NID: <strong class="mono" style="color:#0F172A;">${escapeHtml(cust.personalNumber)}</strong></div>
              <div>DOB: <strong class="mono">${escapeHtml(cust.dateOfBirth)}</strong> · Father: <strong>${escapeHtml(cust.fatherName)}</strong> · Mother: <strong>${escapeHtml(cust.motherName)}</strong></div>
              <div style="margin-top:4px;">Tel: <strong class="mono">${escapeHtml(cust.telephone)}</strong> · Valid: <span class="mono">${escapeHtml(cust.dateOfIssue)} - ${escapeHtml(cust.dateOfExpiry)}</span></div>
              <div style="margin-top:4px; color:#475569;">Address: ${escapeHtml(cust.address)}</div>
            </div>
          </div>
        </div>

        <div class="section">
          <h2 style="margin:0 0 14px; font-size:16px;">Verified Payment List</h2>
          <table class="table">
            <thead>
              <tr>
                <th>Payment Description</th>
                <th>Timestamp</th>
                <th>Status</th>
                <th class="right">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${paymentRowsHtml}
              <tr style="background:#F8FAFC;">
                <td colspan="3"><strong>Total Amount Paid</strong></td>
                <td class="right mono" style="color:#0F766E;"><strong>${totalPaidFormatted}</strong></td>
              </tr>
              <tr>
                <td colspan="3"><strong>Remaining Balance Due</strong></td>
                <td class="right mono" style="color:#0F766E;"><strong>Tk 0.00</strong></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="section">
          <h2 style="margin:0 0 12px; font-size:16px;">Company Receiving Payment Card (Singapore)</h2>
          <div style="background:linear-gradient(135deg,#0F172A 0%,#1E293B 58%,#334155 100%); color:#FFFFFF; border-radius:12px; padding:20px 22px;">
            <div style="display:flex; justify-content:space-between; font-size:12px; opacity:0.9; margin-bottom:14px;">
              <span>${cardBank}</span>
              <strong>${cardNetwork}</strong>
            </div>
            <div class="mono" style="font-size:18px; font-weight:600; letter-spacing:0.08em; margin-bottom:14px;">
              ${cardNumber}
            </div>
            <div style="display:flex; justify-content:space-between; font-size:12px;">
              <span class="mono"><strong>${cardHolder}</strong></span>
              <span class="mono">VALID THRU ${cardExpiry}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="section">
          <div style="font-size:12px; font-weight:600; color:var(--muted);">72-Hour International Time Countdown (Locked)</div>
          <div id="live-countdown" class="mono" style="font-size:32px; font-weight:700; margin:8px 0;">${initH}:${initM}:${initS}</div>
          <div style="font-size:12px; color:var(--subtle);" class="mono">
            Start: 09/12/2026 08:48 (UTC+6)<br/>
            Target (+72h): 12/12/2026 08:48 (UTC+6)<br/>
            <span id="intl-utc"></span>
          </div>
        </div>

        <div class="section">
          <div style="font-size:12px; font-weight:600; color:var(--muted); margin-bottom:4px;">Official Support Email &amp; WhatsApp</div>
          <div class="mono" style="font-size:15px; font-weight:700; color:#0F766E; margin-bottom:10px;">${supportEmail}</div>
          <a href="https://wa.me/13025806728" target="_blank" rel="noopener noreferrer" style="display:block; text-align:center; background:#16A34A; color:#FFFFFF; text-decoration:none; font-weight:600; font-size:13px; padding:10px 14px; border-radius:8px;">
            WhatsApp Support Inbox · +1 (302) 580-6728
          </a>
        </div>

        <div class="section">
          <div class="notice-emerald">
            <strong style="display:block; margin-bottom:6px; font-size:14px;">100% Guaranteed Delivery &amp; 24-Hour Refund Protection</strong>
            <p style="margin:0; font-size:13px;">
              Rest assured with complete confidence: all valid requests will be fulfilled within 72 hours, your allocated number (${sgNumber}) will be delivered to your email address and activated, and 5,000 Coins will be added to your VirtuNum App Wallet within 48-72 hours. If you face any verification issue after receiving the number, email your supporting documents and issue details to ${supportEmail}—our company is strictly committed to refunding 100% of your paid funds (${totalPaidFormatted}) within 24 hours of identifying the issue.
            </p>
          </div>
        </div>

        <div class="section">
          <button type="button" class="btn-primary" onclick="window.print()">
            Print Official Payment Receipt
          </button>
        </div>
      </div>
    </div>
  </main>

  <script>
    (function () {
      var END_MS = ${endMs};
      var el = document.getElementById('live-countdown');
      var utcEl = document.getElementById('intl-utc');
      function pad(n) { return n < 10 ? '0' + n : String(n); }
      function tick() {
        var now = Date.now();
        var diff = Math.max(0, Math.floor((END_MS - now) / 1000));
        var h = Math.floor(diff / 3600);
        var m = Math.floor((diff % 3600) / 60);
        var s = diff % 60;
        if (el) el.textContent = pad(h) + ':' + pad(m) + ':' + pad(s);
        if (utcEl) {
          var d = new Date(now);
          utcEl.textContent = 'Intl. Clock: ' + pad(d.getUTCDate()) + '/' + pad(d.getUTCMonth() + 1) + '/' + d.getUTCFullYear() + ' ' + pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds()) + ' UTC';
        }
      }
      tick();
      setInterval(tick, 1000);
    })();
  </script>
</body>
</html>`;
}
