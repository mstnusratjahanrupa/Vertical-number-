import { jsPDF } from 'jspdf';
import { OrderConfig } from '../types/order';

function formatTk(amount: number): string {
  return `Tk ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatUtcTimestamp(ms: number): string {
  const d = new Date(ms);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = d.getUTCFullYear();
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const min = String(d.getUTCMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min} UTC`;
}

async function loadImageDataUrl(
  src: string,
  mime: 'image/png' | 'image/jpeg' = 'image/png'
): Promise<{ dataUrl: string; width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 200;
        canvas.height = img.naturalHeight || 50;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0);
        resolve({
          dataUrl: canvas.toDataURL(mime, 0.92),
          width: canvas.width,
          height: canvas.height,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function downloadOfficialPaymentReceiptPdf(
  config: OrderConfig
): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const margin = 15;
  const contentWidth = pageWidth - margin * 2; // 180mm
  const totalPaid = config.payments.reduce((sum, p) => sum + p.amountBdt, 0);
  const totalPaidStr = formatTk(totalPaid);
  const issuedAt = formatUtcTimestamp(Date.now());

  const [logo, portrait] = await Promise.all([
    loadImageDataUrl(
      './assets/aistudio/Screenshot_20261208-224729_f3ddd266.jpg',
      'image/png'
    ),
    loadImageDataUrl(config.customer.portraitUrl, 'image/jpeg'),
  ]);

  // Top Accent Bar
  doc.setFillColor(15, 118, 110);
  doc.rect(0, 0, pageWidth, 4, 'F');

  // Header Band
  let y = 11;
  if (logo && logo.width > 0 && logo.height > 0) {
    const targetHeight = 9.5;
    const targetWidth = Math.min(46, (logo.width / logo.height) * targetHeight);
    doc.addImage(logo.dataUrl, 'PNG', margin, y, targetWidth, targetHeight);
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.setTextColor(15, 23, 42);
    doc.text('KrispCall', margin, y + 7);
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text('OFFICIAL PAYMENT RECEIPT', pageWidth - margin, y + 4, {
    align: 'right',
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Receipt No: RCT-${config.orderId}  |  Issued: ${issuedAt}`,
    pageWidth - margin,
    y + 9.5,
    { align: 'right' }
  );

  y += 14;
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.4);
  doc.line(margin, y, pageWidth - margin, y);

  // 1. Order & Service Details Box
  y += 5;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 28, 2, 2, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('ORDER & SERVICE DETAILS', margin + 5, y + 5.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(15, 23, 42);
  doc.text(config.singaporeNumber, margin + 5, y + 12.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(51, 65, 85);
  doc.text(
    `Order #${config.orderId}  ·  ${config.serviceLabel}`,
    margin + 5,
    y + 18.2
  );
  doc.text(
    `VirtuNum Wallet Credit: ${config.unlockedCoins.toLocaleString('en-US')} Coins (48-72h)  |  72h Window: 09/12/2026 08:48 - 12/12/2026 08:48`,
    margin + 5,
    y + 23.8
  );

  // Paid Stamp Box
  doc.setFillColor(240, 253, 250);
  doc.setDrawColor(15, 118, 110);
  doc.setLineWidth(0.5);
  doc.roundedRect(pageWidth - margin - 40, y + 4.5, 35, 13.5, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 118, 110);
  doc.text('PAID IN FULL', pageWidth - margin - 22.5, y + 10.5, {
    align: 'center',
  });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.text('Due: Tk 0.00', pageWidth - margin - 22.5, y + 15.2, {
    align: 'center',
  });

  // 2. Verified Customer Profile (Passport KYC) Box
  y += 33;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, y, contentWidth, 38, 2, 2, 'FD');

  if (portrait && portrait.width > 0 && portrait.height > 0) {
    doc.addImage(portrait.dataUrl, 'JPEG', margin + 4, y + 4, 26, 30);
    doc.setDrawColor(203, 213, 225);
    doc.rect(margin + 4, y + 4, 26, 30);
  }

  const custX = margin + 35;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 118, 110);
  doc.text(
    `VERIFIED CUSTOMER PROFILE  ·  ${config.customer.kycStatus.toUpperCase()}`,
    custX,
    y + 6.5
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(config.customer.fullName, custX, y + 12.8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text(
    `Passport No: ${config.customer.passportNumber}   |   Personal/NID: ${config.customer.personalNumber}   |   DOB: ${config.customer.dateOfBirth}`,
    custX,
    y + 18.8
  );
  doc.text(
    `Nationality: ${config.customer.nationality}   |   Father: ${config.customer.fatherName}   |   Mother: ${config.customer.motherName}`,
    custX,
    y + 24.4
  );
  doc.text(
    `Tel: ${config.customer.telephone}   |   Issued: ${config.customer.dateOfIssue} (${config.customer.issuingAuthority})   |   Exp: ${config.customer.dateOfExpiry}`,
    custX,
    y + 30
  );
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(`Address: ${config.customer.address}`, custX, y + 35);

  // 3. Company Receiving Payment Card Box
  y += 43;
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentWidth, 21, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(15, 23, 42);
  doc.text('COMPANY RECEIVING PAYMENT CARD', margin + 5, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.6);
  doc.setTextColor(51, 65, 85);
  doc.text(
    `Issuing Bank: ${config.receivingCard.bankName}   |   Network: ${config.receivingCard.networkLabel}   |   Status: ${config.receivingCard.status}`,
    margin + 5,
    y + 12
  );
  doc.text(
    `Beneficiary: ${config.receivingCard.cardholderName}   |   Card Number: ${config.receivingCard.cardNumber}   |   Valid Thru: ${config.receivingCard.validThru}`,
    margin + 5,
    y + 17.5
  );

  // 4. Verified Payment Ledger Table
  y += 28;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Verified Payment Ledger', margin, y);

  y += 3.5;
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, y, contentWidth, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.3);
  doc.setTextColor(255, 255, 255);
  doc.text('Payment Description', margin + 4, y + 5.4);
  doc.text('Timestamp', margin + 105, y + 5.4);
  doc.text('Status', margin + 137, y + 5.4);
  doc.text('Amount', pageWidth - margin - 4, y + 5.4, { align: 'right' });

  y += 8;

  config.payments.forEach((payment, idx) => {
    const rowHeight = 13;
    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, rowHeight, 'F');
    }

    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y + rowHeight, pageWidth - margin, y + rowHeight);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(15, 23, 42);
    const titleLines = doc.splitTextToSize(payment.title, 95);
    doc.text(titleLines[0] || payment.title, margin + 4, y + 5.3);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(100, 116, 139);
    const subLines = doc.splitTextToSize(payment.subtitle, 95);
    doc.text(subLines[0] || payment.subtitle, margin + 4, y + 10);

    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(payment.timestamp, margin + 105, y + 7.6);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 118, 110);
    doc.text(payment.status, margin + 137, y + 7.6);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(15, 23, 42);
    doc.text(formatTk(payment.amountBdt), pageWidth - margin - 4, y + 7.6, {
      align: 'right',
    });

    y += rowHeight;
  });

  // Totals Summary Rows
  doc.setFillColor(240, 253, 250);
  doc.rect(margin, y, contentWidth, 9, 'F');
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y + 9, pageWidth - margin, y + 9);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Total Amount Paid', margin + 4, y + 6);
  doc.setTextColor(15, 118, 110);
  doc.text(totalPaidStr, pageWidth - margin - 4, y + 6, { align: 'right' });

  y += 9;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y + 8.5, pageWidth - margin, y + 8.5);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text('Remaining Balance Due', margin + 4, y + 5.7);
  doc.setTextColor(15, 118, 110);
  doc.text('Tk 0.00', pageWidth - margin - 4, y + 5.7, { align: 'right' });

  // 5. Delivery & 24-Hour Refund Guarantee Box
  y += 14.5;
  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(110, 231, 183);
  doc.setLineWidth(0.45);
  doc.roundedRect(margin, y, contentWidth, 38, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(6, 78, 59);
  doc.text(
    '100% Delivery Guarantee & 24-Hour Refund Commitment',
    margin + 5,
    y + 7
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.4);
  doc.setTextColor(6, 95, 70);
  const guaranteeCopy =
    `Rest assured with complete confidence: all valid requests will be fulfilled within 72 hours, ` +
    `your allocated number (${config.singaporeNumber}) will be delivered to your email address and activated, ` +
    `and 5,000 Coins will be added to your VirtuNum App Wallet within 48-72 hours. If you face any ` +
    `verification issue after receiving the number, email your supporting documents and issue details to ` +
    `${config.supportEmail}. Our company is strictly committed to refunding 100% of your paid funds ` +
    `(${totalPaidStr}) within 24 hours of identifying the issue.`;
  const wrappedGuarantee = doc.splitTextToSize(guaranteeCopy, contentWidth - 10);
  doc.text(wrappedGuarantee, margin + 5, y + 13);

  // Footer
  y += 45;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);

  y += 6.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(15, 23, 42);
  doc.text(`Official Support Email: ${config.supportEmail}`, margin, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `KrispCall · Verified Payment Receipt · Order #${config.orderId}`,
    pageWidth - margin,
    y,
    { align: 'right' }
  );

  doc.save(`KrispCall-Payment-Receipt-${config.orderId}.pdf`);
}
