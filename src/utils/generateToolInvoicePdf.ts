export type DocumentKind = 'TAX INVOICE' | 'INVOICE' | 'BILL OF SUPPLY' | 'PROFORMA INVOICE';
export type PaperFormat = 'A4' | 'THERMAL_80MM';
export type TaxRegime = 'GST_SPLIT' | 'GST_IGST' | 'VAT' | 'SALES_TAX' | 'NONE';
export type PriceMode = 'EXCLUSIVE' | 'INCLUSIVE';
export type PaymentStatus = 'PAID' | 'PARTIALLY PAID' | 'UNPAID';

export interface InvoiceLineItem {
  id: string;
  name: string;
  hsn: string;
  qty: number;
  unit: string;
  unitPrice: number;
  taxRate: number;
  discount: number;
}

export interface InvoiceToolState {
  docKind: DocumentKind;
  paperFormat: PaperFormat;
  accentHex: string;
  logoDataUrl: string | null;
  currencyCode: string;
  currencySymbol: string;
  taxRegime: TaxRegime;
  priceMode: PriceMode;
  roundOffEnabled: boolean;

  sellerName: string;
  sellerBranch: string;
  sellerAddress: string;
  sellerPhone: string;
  sellerEmail: string;
  sellerTaxLabel: string;
  sellerTaxId: string;
  sellerLicense: string;

  invoiceNo: string;
  orderNo: string;
  invoiceDate: string;
  dueDate: string;
  placeOfSupply: string;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  amountPaid: number;

  buyerName: string;
  buyerPhone: string;
  buyerEmail: string;
  buyerAddress: string;
  buyerTaxId: string;

  items: InvoiceLineItem[];
  extraDiscount: number;
  bankDetails: string;
  notes: string;
  signatoryName: string;
  footerText: string;
}

export interface ComputedLine {
  item: InvoiceLineItem;
  taxableAmount: number;
  taxAmount: number;
  lineTotal: number;
}

export interface TaxSplitLine {
  label: string;
  amount: number;
}

export interface ComputedTotals {
  lines: ComputedLine[];
  grossItemsTotal: number;
  itemDiscountTotal: number;
  taxableSubtotal: number;
  taxTotal: number;
  taxSplits: TaxSplitLine[];
  extraDiscount: number;
  rawTotal: number;
  roundOff: number;
  grandTotal: number;
  paidAmount: number;
  balanceDue: number;
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return [234, 99, 16];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b) ? [234, 99, 16] : [r, g, b];
}

export function formatMoney(val: number, symbol: string): string {
  const num = Number(val || 0).toFixed(2);
  return `${symbol}${num}`;
}

export function computeInvoiceTotals(state: InvoiceToolState): ComputedTotals {
  const taxActive = state.taxRegime !== 'NONE';
  const rateBuckets = new Map<number, number>();
  let grossItemsTotal = 0;
  let itemDiscountTotal = 0;
  let taxableSubtotal = 0;
  let taxTotal = 0;

  const lines: ComputedLine[] = state.items.map((item) => {
    const qty = Math.max(0, Number(item.qty) || 0);
    const unitPrice = Math.max(0, Number(item.unitPrice) || 0);
    const disc = Math.max(0, Number(item.discount) || 0);
    const effectiveRate = taxActive ? Math.max(0, Number(item.taxRate) || 0) : 0;
    const rawLine = qty * unitPrice;
    const afterDisc = Math.max(0, rawLine - disc);

    grossItemsTotal += rawLine;
    itemDiscountTotal += disc;

    let taxable = afterDisc;
    let taxAmt = 0;

    if (effectiveRate > 0) {
      if (state.priceMode === 'INCLUSIVE') {
        taxable = afterDisc / (1 + effectiveRate / 100);
        taxAmt = afterDisc - taxable;
      } else {
        taxAmt = taxable * (effectiveRate / 100);
      }
      rateBuckets.set(effectiveRate, (rateBuckets.get(effectiveRate) || 0) + taxAmt);
    }

    taxableSubtotal += taxable;
    taxTotal += taxAmt;

    return {
      item,
      taxableAmount: taxable,
      taxAmount: taxAmt,
      lineTotal: taxable + taxAmt,
    };
  });

  const extraDiscount = Math.max(0, Number(state.extraDiscount) || 0);
  const taxSplits: TaxSplitLine[] = [];

  if (taxTotal > 0.001) {
    const sortedRates = Array.from(rateBuckets.entries()).sort((a, b) => a[0] - b[0]);
    for (const [rate, amt] of sortedRates) {
      if (state.taxRegime === 'GST_SPLIT') {
        const halfRate = rate / 2;
        const halfAmt = amt / 2;
        taxSplits.push({ label: `CGST @ ${halfRate}%`, amount: halfAmt });
        taxSplits.push({ label: `SGST @ ${halfRate}%`, amount: amt - halfAmt });
      } else if (state.taxRegime === 'GST_IGST') {
        taxSplits.push({ label: `IGST @ ${rate}%`, amount: amt });
      } else if (state.taxRegime === 'VAT') {
        taxSplits.push({ label: `VAT @ ${rate}%`, amount: amt });
      } else if (state.taxRegime === 'SALES_TAX') {
        taxSplits.push({ label: `Sales Tax @ ${rate}%`, amount: amt });
      }
    }
  }

  const rawTotal = Math.max(0, taxableSubtotal + taxTotal - extraDiscount);
  const roundedTotal = state.roundOffEnabled ? Math.round(rawTotal) : rawTotal;
  const roundOff = Number((roundedTotal - rawTotal).toFixed(2));
  const grandTotal = Number((rawTotal + roundOff).toFixed(2));

  let paidAmount = 0;
  if (state.paymentStatus === 'PAID') {
    paidAmount = grandTotal;
  } else if (state.paymentStatus === 'PARTIALLY PAID') {
    paidAmount = Math.min(grandTotal, Math.max(0, Number(state.amountPaid) || 0));
  }
  const balanceDue = Math.max(0, Number((grandTotal - paidAmount).toFixed(2)));

  return {
    lines,
    grossItemsTotal,
    itemDiscountTotal,
    taxableSubtotal,
    taxTotal,
    taxSplits,
    extraDiscount,
    rawTotal,
    roundOff,
    grandTotal,
    paidAmount,
    balanceDue,
  };
}

export async function exportInvoicePdf(state: InvoiceToolState): Promise<string> {
  const [{ jsPDF }, { default: autoTable }, fonts] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
    import('./customFonts'),
  ]);

  const computed = computeInvoiceTotals(state);
  const accent = hexToRgb(state.accentHex);
  const dark: [number, number, number] = [15, 23, 42];
  const mid: [number, number, number] = [71, 85, 105];
  const muted: [number, number, number] = [100, 116, 139];
  const green: [number, number, number] = [22, 163, 74];
  const red: [number, number, number] = [220, 38, 38];
  const sym = state.currencySymbol === 'AED ' || state.currencySymbol === 'RM ' || state.currencySymbol === 'SAR '
    ? state.currencySymbol
    : `${state.currencySymbol} `;

  if (state.paperFormat === 'THERMAL_80MM') {
    const estHeight = Math.max(150, 115 + computed.lines.length * 10 + computed.taxSplits.length * 6);
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [80, estHeight] });
    doc.addFileToVFS('Roboto-Regular.ttf', fonts.ROBOTO_REGULAR_BASE64);
    doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
    doc.addFont('Roboto-Regular.ttf', 'Roboto', 'italic');
    doc.addFileToVFS('Roboto-Bold.ttf', fonts.ROBOTO_BOLD_BASE64);
    doc.addFont('Roboto-Bold.ttf', 'Roboto', 'bold');

    const w = 80;
    const m = 5;
    let y = 8;

    if (state.logoDataUrl) {
      try {
        doc.addImage(state.logoDataUrl, m + 25, y, 20, 14, undefined, 'FAST');
        y += 17;
      } catch { /* skip unreadable logo */ }
    }

    doc.setFont('Roboto', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...dark);
    doc.text(state.sellerName || 'Business Name', w / 2, y, { align: 'center', maxWidth: w - m * 2 });
    y += 4.5;

    doc.setFont('Roboto', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...mid);
    if (state.sellerAddress) {
      const addrLines = doc.splitTextToSize(state.sellerAddress, w - m * 2);
      doc.text(addrLines, w / 2, y, { align: 'center' });
      y += addrLines.length * 3.4;
    }
    if (state.sellerTaxId) {
      doc.text(`${state.sellerTaxLabel || 'Tax ID'}: ${state.sellerTaxId}`, w / 2, y, { align: 'center' });
      y += 3.5;
    }
    if (state.sellerPhone) {
      doc.text(`Ph: ${state.sellerPhone}`, w / 2, y, { align: 'center' });
      y += 3.8;
    }

    doc.setDrawColor(148, 163, 184);
    doc.setLineDashPattern([1.2, 1.2], 0);
    doc.line(m, y, w - m, y);
    y += 4;
    doc.setFont('Roboto', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...dark);
    doc.text(state.docKind, w / 2, y, { align: 'center' });
    y += 4;
    doc.setFont('Roboto', 'normal');
    doc.setFontSize(7.2);
    doc.text(`No: ${state.invoiceNo}   Date: ${state.invoiceDate}`, w / 2, y, { align: 'center' });
    y += 3.5;
    if (state.buyerName) {
      doc.text(`Bill To: ${state.buyerName}`, w / 2, y, { align: 'center', maxWidth: w - m * 2 });
      y += 3.8;
    }
    doc.line(m, y, w - m, y);
    y += 4.5;

    doc.setFont('Roboto', 'bold');
    doc.setFontSize(7.2);
    doc.text('ITEM', m, y);
    doc.text('QTY', 45, y, { align: 'right' });
    doc.text('AMT', w - m, y, { align: 'right' });
    y += 2;
    doc.line(m, y, w - m, y);
    y += 4;

    doc.setFont('Roboto', 'normal');
    for (const line of computed.lines) {
      const nameLines = doc.splitTextToSize(line.item.name || 'Item', 33);
      doc.text(nameLines, m, y);
      doc.text(`${line.item.qty}`, 45, y, { align: 'right' });
      doc.text(formatMoney(line.lineTotal, sym), w - m, y, { align: 'right' });
      y += Math.max(4, nameLines.length * 3.3);
    }

    y += 1.5;
    doc.line(m, y, w - m, y);
    y += 4;

    const addThermalTotal = (label: string, val: string, bold = false) => {
      doc.setFont('Roboto', bold ? 'bold' : 'normal');
      doc.setFontSize(bold ? 9.5 : 7.5);
      doc.setTextColor(...(bold ? accent : dark));
      doc.text(label, m, y);
      doc.text(val, w - m, y, { align: 'right' });
      y += bold ? 5 : 3.8;
    };

    addThermalTotal('Subtotal', formatMoney(computed.taxableSubtotal, sym));
    for (const sp of computed.taxSplits) {
      addThermalTotal(sp.label, formatMoney(sp.amount, sym));
    }
    if (computed.extraDiscount > 0.001) {
      addThermalTotal('Discount', `-${formatMoney(computed.extraDiscount, sym)}`);
    }
    if (Math.abs(computed.roundOff) > 0.001) {
      addThermalTotal('Round Off', formatMoney(computed.roundOff, sym));
    }
    doc.setLineDashPattern([], 0);
    doc.setDrawColor(...dark);
    doc.line(m, y - 1, w - m, y - 1);
    y += 3.5;
    addThermalTotal('GRAND TOTAL', formatMoney(computed.grandTotal, sym), true);

    doc.setFont('Roboto', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(...mid);
    doc.text(`${state.paymentStatus} VIA ${state.paymentMethod}`, w / 2, y + 1, { align: 'center' });
    y += 5;

    doc.setFont('Roboto', 'italic');
    doc.setFontSize(7);
    doc.text(state.footerText || 'Thank you! Visit again.', w / 2, y, { align: 'center', maxWidth: w - m * 2 });

    const safeFile = `Receipt-${(state.invoiceNo || '001').replace(/[^\w-]/g, '_')}.pdf`;
    doc.save(safeFile);
    return safeFile;
  }

  // Standard A4 Invoice matching CafeQR POS invoicePdf.js architecture
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  doc.addFileToVFS('Roboto-Regular.ttf', fonts.ROBOTO_REGULAR_BASE64);
  doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
  doc.addFont('Roboto-Regular.ttf', 'Roboto', 'italic');
  doc.addFileToVFS('Roboto-Bold.ttf', fonts.ROBOTO_BOLD_BASE64);
  doc.addFont('Roboto-Bold.ttf', 'Roboto', 'bold');

  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const margin = 12;

  let textStartX = margin;
  if (state.logoDataUrl) {
    try {
      doc.addImage(state.logoDataUrl, margin, margin - 1, 20, 20, undefined, 'FAST');
      textStartX = margin + 24;
    } catch { /* skip unreadable logo */ }
  }

  doc.setTextColor(...dark);
  doc.setFont('Roboto', 'bold');
  doc.setFontSize(13.5);
  doc.text(state.sellerName || 'Business Name', textStartX, 16);

  let headerY = 20.5;
  if (state.sellerBranch) {
    doc.setFont('Roboto', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...mid);
    doc.text(state.sellerBranch, textStartX, headerY);
    headerY += 4.3;
  }

  doc.setFont('Roboto', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...mid);

  if (state.sellerAddress) {
    const addrParts = doc.splitTextToSize(state.sellerAddress, 78);
    for (const part of addrParts) {
      doc.text(part, textStartX, headerY);
      headerY += 3.6;
    }
  }

  const contactParts = [
    state.sellerPhone ? `Ph: ${state.sellerPhone}` : '',
    state.sellerEmail ? `Email: ${state.sellerEmail}` : '',
  ].filter(Boolean);
  if (contactParts.length > 0) {
    doc.text(contactParts.join('  |  '), textStartX, headerY);
    headerY += 3.6;
  }

  const taxParts = [
    state.sellerTaxId ? `${state.sellerTaxLabel || 'Tax ID'}: ${state.sellerTaxId}` : '',
    state.sellerLicense ? `Lic: ${state.sellerLicense}` : '',
  ].filter(Boolean);
  if (taxParts.length > 0) {
    doc.text(taxParts.join('  |  '), textStartX, headerY);
    headerY += 3.6;
  }

  doc.setFont('Roboto', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(...dark);
  doc.text(state.docKind || 'TAX INVOICE', W - margin, 17, { align: 'right' });

  const statusColor = state.paymentStatus === 'PAID' ? green : state.paymentStatus === 'PARTIALLY PAID' ? accent : red;
  const statusBg: [number, number, number] = state.paymentStatus === 'PAID'
    ? [240, 253, 244]
    : state.paymentStatus === 'PARTIALLY PAID'
      ? [255, 251, 235]
      : [254, 242, 242];
  const badgeW = state.paymentStatus === 'PARTIALLY PAID' ? 30 : 20;
  const badgeX = W - margin - badgeW;
  doc.setDrawColor(...statusColor);
  doc.setLineWidth(0.3);
  doc.setFillColor(...statusBg);
  doc.roundedRect(badgeX, 20.5, badgeW, 5.5, 1, 1, 'FD');
  doc.setFont('Roboto', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(...statusColor);
  doc.text(state.paymentStatus, badgeX + badgeW / 2, 24.3, { align: 'center' });

  let y = Math.max(46, headerY + 5);

  // Meta band card (matching CafeQR app aesthetic)
  const metaCardH = 30;
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, W - margin * 2, metaCardH, 2, 2, 'F');
  doc.setFillColor(...accent);
  doc.roundedRect(margin, y, 4, metaCardH, 2, 2, 'F');
  doc.setFillColor(248, 250, 252);
  doc.rect(margin + 1.5, y, 2.5, metaCardH, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, y, W - margin * 2, metaCardH, 2, 2, 'S');

  const dividerX = margin + 84;
  doc.line(dividerX, y + 3, dividerX, y + metaCardH - 3);

  const metaField = (label: string, value: string, x: number, baseY: number, boldVal = true) => {
    doc.setFont('Roboto', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(...muted);
    doc.text(label, x, baseY);
    doc.setFont('Roboto', boldVal ? 'bold' : 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(...dark);
    doc.text(value || '—', x, baseY + 4);
  };

  metaField('INVOICE NO', state.invoiceNo, margin + 6, y + 5.5);
  metaField('ORDER / REF', state.orderNo, margin + 45, y + 5.5);
  metaField('INVOICE DATE', state.invoiceDate, margin + 6, y + 16.5, false);
  metaField(state.dueDate ? 'DUE DATE' : 'SUPPLY PLACE', state.dueDate || state.placeOfSupply || 'Local', margin + 45, y + 16.5, false);

  const custX = dividerX + 6;
  let custY = y + 5.5;
  doc.setFont('Roboto', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(...muted);
  doc.text('BILL TO / CUSTOMER', custX, custY);

  if (state.placeOfSupply) {
    doc.setFont('Roboto', 'normal');
    doc.setFontSize(6.8);
    doc.text(`Supply: ${state.placeOfSupply}`, W - margin - 4, custY, { align: 'right' });
  }
  custY += 4.3;

  doc.setFont('Roboto', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...dark);
  doc.text(state.buyerName || 'Walk-In Customer', custX, custY);
  custY += 4.1;

  const custContacts = [
    state.buyerPhone ? `Ph: ${state.buyerPhone}` : '',
    state.buyerEmail ? state.buyerEmail : '',
  ].filter(Boolean);
  if (custContacts.length > 0) {
    doc.setFont('Roboto', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...mid);
    doc.text(custContacts.join('  •  '), custX, custY, { maxWidth: W - margin - custX - 4 });
    custY += 3.8;
  }

  const custExtras = [
    state.buyerAddress ? (state.buyerAddress.length > 42 ? `${state.buyerAddress.slice(0, 42)}…` : state.buyerAddress) : '',
    state.buyerTaxId ? `Tax ID: ${state.buyerTaxId}` : '',
  ].filter(Boolean);
  if (custExtras.length > 0) {
    doc.setFont('Roboto', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(...accent);
    doc.text(custExtras.join('  •  '), custX, custY, { maxWidth: W - margin - custX - 4 });
  }

  y += metaCardH + 7;

  const taxColTitle = state.taxRegime === 'NONE'
    ? 'Tax'
    : state.taxRegime.startsWith('GST')
      ? 'GST %'
      : state.taxRegime === 'VAT'
        ? 'VAT %'
        : 'Tax %';

  const tableRows = computed.lines.map((line, i) => ({
    idx: String(i + 1),
    name: line.item.hsn ? `${line.item.name || 'Item'}\nHSN/SAC: ${line.item.hsn}` : (line.item.name || 'Item'),
    qty: `${line.item.qty}${line.item.unit ? ` ${line.item.unit}` : ''}`,
    unitPrice: formatMoney(line.item.unitPrice, sym),
    tax: state.taxRegime === 'NONE' || line.item.taxRate <= 0 ? '—' : `${line.item.taxRate}%`,
    discount: line.item.discount > 0 ? formatMoney(line.item.discount, sym) : '—',
    total: formatMoney(line.lineTotal, sym),
  }));

  autoTable(doc, {
    startY: y,
    columns: [
      { header: '#', dataKey: 'idx' },
      { header: 'Item / Description', dataKey: 'name' },
      { header: 'Qty', dataKey: 'qty' },
      { header: 'Unit Rate', dataKey: 'unitPrice' },
      { header: taxColTitle, dataKey: 'tax' },
      { header: 'Discount', dataKey: 'discount' },
      { header: 'Total', dataKey: 'total' },
    ],
    body: tableRows.length > 0 ? tableRows : [{ idx: '—', name: 'No items added', qty: '', unitPrice: '', tax: '', discount: '', total: '' }],
    theme: 'plain',
    styles: {
      font: 'Roboto',
      fontSize: 8.5,
      cellPadding: { top: 3.3, bottom: 3.3, left: 2.5, right: 2.5 },
      textColor: dark,
      valign: 'middle',
    },
    headStyles: {
      fillColor: [255, 255, 255],
      textColor: mid,
      fontSize: 8.2,
      fontStyle: 'bold',
    },
    columnStyles: {
      idx: { halign: 'center', cellWidth: 10 },
      qty: { halign: 'center', cellWidth: 20 },
      unitPrice: { halign: 'right', cellWidth: 26 },
      tax: { halign: 'center', cellWidth: 18 },
      discount: { halign: 'right', cellWidth: 22 },
      total: { halign: 'right', cellWidth: 28 },
    },
    didDrawCell: (data) => {
      if (data.section === 'head') {
        doc.setDrawColor(...accent);
        doc.setLineWidth(0.55);
        doc.line(data.cell.x, data.cell.y + data.cell.height, data.cell.x + data.cell.width, data.cell.y + data.cell.height);
      } else if (data.section === 'body') {
        doc.setDrawColor(241, 245, 249);
        doc.setLineWidth(0.15);
        doc.line(data.cell.x, data.cell.y + data.cell.height, data.cell.x + data.cell.width, data.cell.y + data.cell.height);
      }
    },
    margin: { left: margin, right: margin },
  });

  const autoTableDoc = doc as unknown as { lastAutoTable?: { finalY?: number } };
  const tableBottomY = autoTableDoc.lastAutoTable?.finalY ?? y + 30;

  const totalRows: Array<[string, string]> = [];
  if (computed.itemDiscountTotal > 0.001) {
    totalRows.push(['Item Discounts', `-${formatMoney(computed.itemDiscountTotal, sym)}`]);
  }
  totalRows.push(['Taxable Subtotal', formatMoney(computed.taxableSubtotal, sym)]);
  for (const sp of computed.taxSplits) {
    totalRows.push([sp.label, formatMoney(sp.amount, sym)]);
  }
  if (computed.extraDiscount > 0.001) {
    totalRows.push(['Additional Discount', `-${formatMoney(computed.extraDiscount, sym)}`]);
  }
  if (Math.abs(computed.roundOff) > 0.001) {
    totalRows.push(['Round Off', `${computed.roundOff > 0 ? '+' : ''}${formatMoney(computed.roundOff, sym)}`]);
  }

  const boxW = 82;
  const boxX = W - margin - boxW;
  const estTotalsH = totalRows.length * 5.8 + 26;
  let totalsY = tableBottomY + 8;

  if (totalsY + estTotalsH > H - 28) {
    doc.addPage();
    totalsY = margin + 4;
  }

  // Left block: Payment Method, Bank/UPI & Notes
  let leftY = totalsY;
  doc.setFont('Roboto', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...muted);
  doc.text('PAYMENT METHOD', margin, leftY);
  doc.setFont('Roboto', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...dark);
  doc.text(state.paymentMethod || 'UPI / Bank / Cash', margin, leftY + 4.3);
  leftY += 11;

  if (state.bankDetails.trim()) {
    doc.setFont('Roboto', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...muted);
    doc.text('BANK / UPI PAYMENT DETAILS', margin, leftY);
    doc.setFont('Roboto', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...dark);
    const bankLines = doc.splitTextToSize(state.bankDetails.trim(), boxX - margin - 8);
    doc.text(bankLines, margin, leftY + 4.2);
    leftY += bankLines.length * 3.8 + 6;
  }

  if (state.notes.trim()) {
    doc.setFont('Roboto', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...muted);
    doc.text('NOTES / TERMS & CONDITIONS', margin, leftY);
    doc.setFont('Roboto', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...dark);
    const noteLines = doc.splitTextToSize(state.notes.trim(), boxX - margin - 8);
    doc.text(noteLines, margin, leftY + 4.2);
    leftY += noteLines.length * 3.8 + 6;
  }

  // Right block: Financial Summary
  doc.setDrawColor(...accent);
  doc.setLineWidth(0.4);
  doc.line(boxX, totalsY - 1, boxX + boxW, totalsY - 1);

  let rowY = totalsY + 3.5;
  for (const [lbl, val] of totalRows) {
    doc.setFont('Roboto', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(...mid);
    doc.text(lbl, boxX + 2, rowY);
    doc.setTextColor(...dark);
    doc.text(val, boxX + boxW - 2, rowY, { align: 'right' });
    rowY += 5.8;
  }

  doc.setDrawColor(...accent);
  doc.setLineWidth(0.6);
  doc.line(boxX, rowY - 1, boxX + boxW, rowY - 1);
  rowY += 4.5;

  doc.setFont('Roboto', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...accent);
  doc.text('GRAND TOTAL', boxX + 2, rowY);
  doc.text(formatMoney(computed.grandTotal, sym), boxX + boxW - 2, rowY, { align: 'right' });

  rowY += 6;
  doc.setFont('Roboto', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...mid);
  doc.text('Paid Amount', boxX + 2, rowY);
  doc.text(formatMoney(computed.paidAmount, sym), boxX + boxW - 2, rowY, { align: 'right' });

  rowY += 5.5;
  doc.setFont('Roboto', 'bold');
  doc.setTextColor(...dark);
  doc.text('Balance Due', boxX + 2, rowY);
  doc.text(formatMoney(computed.balanceDue, sym), boxX + boxW - 2, rowY, { align: 'right' });

  if (state.signatoryName.trim()) {
    rowY += 14;
    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.25);
    doc.line(boxX + 18, rowY - 4, boxX + boxW, rowY - 4);
    doc.setFont('Roboto', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...mid);
    doc.text(state.signatoryName.trim(), boxX + boxW, rowY, { align: 'right' });
  }

  const bottomY = Math.max(rowY, leftY) + 10;
  doc.setDrawColor(...accent);
  doc.setLineWidth(0.35);
  doc.line(margin, bottomY, W - margin, bottomY);

  doc.setFont('Roboto', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(...mid);
  doc.text(state.footerText || 'Thank you for your business!', W / 2, bottomY + 6, { align: 'center', maxWidth: W - margin * 2 });

  doc.setFont('Roboto', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text('Generated with CafeQR Free Invoice Maker · www.cafeqr.in', W / 2, bottomY + 12, { align: 'center' });

  const safeFile = `Invoice-${(state.invoiceNo || 'INV-001').replace(/[^\w-]/g, '_')}.pdf`;
  doc.save(safeFile);
  return safeFile;
}
