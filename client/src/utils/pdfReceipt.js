import { jsPDF } from 'jspdf';
import { formatDateTimeIST } from './formatters';

export function downloadOrderReceiptPDF(order) {
  if (!order) return;

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 44;
  let y = 48;

  // Midnight Forest Green header band
  doc.setFillColor(16, 45, 39); // #102D27
  doc.rect(0, 0, pageWidth, 118, 'F');

  // Champagne accent stripe
  doc.setFillColor(217, 198, 160); // #D9C6A0
  doc.rect(0, 118, pageWidth, 4, 'F');

  // Brand title
  doc.setTextColor(247, 243, 233); // #F7F3E9
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('SNACKCHAT ~SRN', margin, y);

  doc.setTextColor(217, 198, 160);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('BITE INTO THE VIBE.', margin, y + 18);

  // Order Receipt label & Order ID on right
  doc.setTextColor(217, 198, 160);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('OFFICIAL ORDER RECEIPT', pageWidth - margin, y - 4, { align: 'right' });

  doc.setTextColor(255, 255, 255);
  doc.setFont('courier', 'bold');
  doc.setFontSize(14);
  doc.text(order.order_id, pageWidth - margin, y + 18, { align: 'right' });

  y = 152;

  // Customer & Collection Summary Box
  doc.setFillColor(247, 243, 233); // #F7F3E9
  doc.setDrawColor(217, 198, 160);
  doc.roundedRect(margin, y, pageWidth - margin * 2, 108, 8, 8, 'FD');

  doc.setTextColor(23, 26, 24); // #171A18
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);

  const leftColX = margin + 16;
  const rightColX = pageWidth / 2 + 12;

  doc.text('CUSTOMER', leftColX, y + 22);
  doc.text('COLLECTION LOCATION', rightColX, y + 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(String(order.customer_name || '-'), leftColX, y + 38);
  doc.text(`Mobile: ${order.mobile || '-'}`, leftColX, y + 54);
  doc.text(`Date: ${formatDateTimeIST(order.created_at)}`, leftColX, y + 70);

  doc.text(String(order.collection_location || 'VIT-AP Main Gate'), rightColX, y + 38);
  doc.text('Payment: At Collection (No advance required)', rightColX, y + 54);

  doc.setFont('helvetica', 'bold');
  if (order.payment_status === 'PAID') {
    doc.setTextColor(38, 116, 91); // #26745B
  } else {
    doc.setTextColor(180, 110, 20);
  }
  doc.text(`Payment Status: ${order.payment_status || 'PENDING'}`, rightColX, y + 70);

  y += 136;

  // Items Table Header
  doc.setFillColor(16, 45, 39);
  doc.rect(margin, y, pageWidth - margin * 2, 26, 'F');
  doc.setTextColor(217, 198, 160);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);

  doc.text('ITEM', margin + 12, y + 17);
  doc.text('QTY', pageWidth - margin - 175, y + 17, { align: 'right' });
  doc.text('UNIT PRICE', pageWidth - margin - 95, y + 17, { align: 'right' });
  doc.text('AMOUNT', pageWidth - margin - 12, y + 17, { align: 'right' });

  y += 26;

  // Items Rows
  const items = Array.isArray(order.items) ? order.items : [];
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);

  items.forEach((item, index) => {
    if (y > 730) {
      doc.addPage();
      y = 50;
    }

    if (index % 2 === 1) {
      doc.setFillColor(247, 243, 233);
      doc.rect(margin, y, pageWidth - margin * 2, 24, 'F');
    }

    doc.setTextColor(23, 26, 24);
    doc.text(String(item.item_name || item.name || ''), margin + 12, y + 16);
    doc.text(String(item.quantity), pageWidth - margin - 175, y + 16, { align: 'right' });
    doc.text(`Rs. ${Number(item.unit_price).toLocaleString('en-IN')}`, pageWidth - margin - 95, y + 16, {
      align: 'right',
    });
    doc.text(`Rs. ${Number(item.line_total).toLocaleString('en-IN')}`, pageWidth - margin - 12, y + 16, {
      align: 'right',
    });

    y += 24;
  });

  // Total Row
  y += 8;
  doc.setDrawColor(16, 45, 39);
  doc.setLineWidth(1.2);
  doc.line(margin, y, pageWidth - margin, y);
  y += 22;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(16, 45, 39);
  doc.text('TOTAL AMOUNT', margin + 12, y);
  doc.text(
    `Rs. ${Number(order.total_amount).toLocaleString('en-IN')}`,
    pageWidth - margin - 12,
    y,
    { align: 'right' }
  );

  // Footer note
  y += 44;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 105, 102);
  doc.text(
    'Please present this Order ID at VIT-AP Main Gate during collection. Payment is settled at collection time.',
    margin,
    y
  );

  doc.save(`SNACKCHAT-SRN-${order.order_id}.pdf`);
}
