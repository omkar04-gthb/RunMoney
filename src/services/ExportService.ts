import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Expense } from '../types/expense';
import { registerPdfFonts } from '../utils/pdfFont';

export interface PDFExportOptions {
  currency?: string;
  reportTitle?: string;
  dateRangeLabel?: string;
}

export class ExportService {
  /**
   * Format currency value cleanly with sign and proper formatting.
   * Ensures no broken spacing between symbol and digits.
   */
  private static formatCurrency(amount: number, currency = '₹'): string {
    const formattedNum = Math.abs(amount).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return `${currency}${formattedNum}`;
  }

  private static formatSignedAmount(amount: number, type: 'income' | 'expense', currency = '₹'): string {
    const formattedNum = Math.abs(amount).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    if (type === 'income') {
      return `+${currency}${formattedNum}`;
    } else {
      return `-${currency}${formattedNum}`;
    }
  }

  /**
   * Format a date string (YYYY-MM-DD) to readable format (e.g. 05 Aug 2026)
   */
  private static formatDate(dateStr: string): string {
    if (!dateStr) return '—';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const [year, month, day] = parts;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthIdx = parseInt(month, 10) - 1;
    if (monthIdx < 0 || monthIdx > 11) return dateStr;
    return `${day} ${months[monthIdx]} ${year}`;
  }

  /**
   * Format payment method labels cleanly
   */
  private static formatPaymentMethod(method: string): string {
    switch (method) {
      case 'upi': return 'UPI';
      case 'card': return 'Card';
      case 'cash': return 'Cash';
      case 'bank': return 'Bank Transfer';
      default: return method ? method.toUpperCase() : 'Other';
    }
  }

  /**
   * Generate and download a professional A4 PDF financial expense report
   */
  public static async exportToPDF(
    expenses: Expense[],
    currency = '₹',
    options: PDFExportOptions = {}
  ): Promise<void> {
    if (!expenses || expenses.length === 0) return;

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    // Register custom TTF fonts for clean Indian Rupee symbol (₹) and crisp numbers
    const fontName = await registerPdfFonts(doc);

    // 1. Top Decorative Brand Strip (Slate 900)
    doc.setFillColor(15, 23, 42);
    doc.rect(14, 10, 182, 3, 'F');

    // 2. Main Title & Header Branding
    doc.setFont(fontName, 'bold');
    doc.setFontSize(16);
    doc.setTextColor(15, 23, 42);
    doc.text(options.reportTitle || 'RunMoney Expense Report', 14, 21);

    doc.setFont(fontName, 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text('OFFICIAL FINANCIAL STATEMENT & EXPENSE LEDGER', 14, 26);

    // Meta Information (Right-aligned card box)
    const generatedOn = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const allDates = expenses.map(e => e.date).filter(Boolean).sort();
    const computedRange = allDates.length > 0
      ? `${ExportService.formatDate(allDates[0])} — ${ExportService.formatDate(allDates[allDates.length - 1])}`
      : 'All Time';
    const dateRange = options.dateRangeLabel || computedRange;

    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(`Generated: ${generatedOn}`, 196, 19, { align: 'right' });
    doc.text(`Period: ${dateRange}`, 196, 23.5, { align: 'right' });
    doc.text(`Total Transactions: ${expenses.length}`, 196, 28, { align: 'right' });

    // Divider Line
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.4);
    doc.line(14, 31, 196, 31);

    // Compute Income & Expense Totals
    const expenseItems = expenses.filter(e => e.type === 'expense');
    const incomeItems = expenses.filter(e => e.type === 'income');
    const totalExpense = expenseItems.reduce((sum, e) => sum + e.amount, 0);
    const totalIncome = incomeItems.reduce((sum, e) => sum + e.amount, 0);
    const netBalance = totalIncome - totalExpense;

    // 3. Executive Financial Summary Cards
    // Card 1: Income
    doc.setFillColor(240, 253, 244);
    doc.setDrawColor(220, 252, 231);
    doc.roundedRect(14, 35, 57, 21, 2, 2, 'FD');
    
    doc.setFont(fontName, 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(22, 101, 52);
    doc.text('TOTAL INCOME', 18, 41);

    doc.setFontSize(10.5);
    doc.setTextColor(21, 128, 61);
    doc.text(`+${ExportService.formatCurrency(totalIncome, currency)}`, 18, 50.5);

    // Card 2: Expenses
    doc.setFillColor(254, 242, 242);
    doc.setDrawColor(254, 226, 226);
    doc.roundedRect(76.5, 35, 57, 21, 2, 2, 'FD');

    doc.setFont(fontName, 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(153, 27, 27);
    doc.text('TOTAL EXPENSES', 80.5, 41);

    doc.setFontSize(10.5);
    doc.setTextColor(185, 28, 28);
    doc.text(`-${ExportService.formatCurrency(totalExpense, currency)}`, 80.5, 50.5);

    // Card 3: Net Balance
    const isNetPositive = netBalance >= 0;
    doc.setFillColor(isNetPositive ? 239 : 254, isNetPositive ? 246 : 242, isNetPositive ? 255 : 242);
    doc.setDrawColor(isNetPositive ? 219 : 254, isNetPositive ? 234 : 226, isNetPositive ? 254 : 226);
    doc.roundedRect(139, 35, 57, 21, 2, 2, 'FD');

    doc.setFont(fontName, 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(isNetPositive ? 30 : 153, isNetPositive ? 64 : 27, isNetPositive ? 175 : 27);
    doc.text('NET BALANCE', 143, 41);

    doc.setFontSize(10.5);
    doc.setTextColor(isNetPositive ? 29 : 185, isNetPositive ? 78 : 28, isNetPositive ? 216 : 28);
    const signedNet = (isNetPositive ? '+' : '-') + ExportService.formatCurrency(Math.abs(netBalance), currency);
    doc.text(signedNet, 143, 50.5);

    let startY = 62;

    // 4. Section 1: Category-Wise Summary
    const categoryMap: Record<string, { amount: number; count: number }> = {};
    expenseItems.forEach(e => {
      const cat = e.category || 'Uncategorized';
      if (!categoryMap[cat]) categoryMap[cat] = { amount: 0, count: 0 };
      categoryMap[cat].amount += e.amount;
      categoryMap[cat].count += 1;
    });

    const categorySummaryRows = Object.entries(categoryMap)
      .sort((a, b) => b[1].amount - a[1].amount)
      .map(([cat, data]) => [
        cat,
        data.count.toString(),
        totalExpense > 0 ? `${((data.amount / totalExpense) * 100).toFixed(1)}%` : '0.0%',
        `-${ExportService.formatCurrency(data.amount, currency)}`
      ]);

    if (categorySummaryRows.length > 0) {
      doc.setFont(fontName, 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text('Category-Wise Expense Summary', 14, startY);

      autoTable(doc, {
        startY: startY + 3,
        head: [['Category', 'Count', '% Share', 'Amount']],
        body: categorySummaryRows,
        foot: [['Total Expenses', expenseItems.length.toString(), '100%', `-${ExportService.formatCurrency(totalExpense, currency)}`]],
        theme: 'striped',
        headStyles: {
          fillColor: [15, 23, 42],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          fontSize: 8.5,
          font: fontName,
          cellPadding: 2.2
        },
        footStyles: {
          fillColor: [241, 245, 249],
          textColor: [15, 23, 42],
          fontStyle: 'bold',
          fontSize: 8.5,
          font: fontName,
          cellPadding: 2.2
        },
        bodyStyles: {
          font: fontName,
          fontSize: 8,
          textColor: [30, 41, 59],
          cellPadding: 2
        },
        columnStyles: {
          0: { cellWidth: 70 },
          1: { halign: 'center', cellWidth: 26 },
          2: { halign: 'right', cellWidth: 34 },
          3: { halign: 'right', cellWidth: 52, fontStyle: 'bold' }
        },
        margin: { left: 14, right: 14 }
      });

      startY = (doc as any).lastAutoTable.finalY + 9;
    }

    // 5. Section 2: Detailed Transaction Ledger
    doc.setFont(fontName, 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text('Detailed Transaction Ledger', 14, startY);

    const sortedExpenses = [...expenses].sort(
      (a, b) => new Date(b.date + 'T' + (b.time || '00:00')).getTime()
               - new Date(a.date + 'T' + (a.time || '00:00')).getTime()
    );

    const detailedRows = sortedExpenses.map(e => [
      ExportService.formatDate(e.date),
      e.description || e.category,
      e.category || 'Uncategorized',
      ExportService.formatPaymentMethod(e.paymentMethod),
      ExportService.formatSignedAmount(e.amount, e.type, currency)
    ]);

    autoTable(doc, {
      startY: startY + 3,
      head: [['Date', 'Description / Merchant', 'Category', 'Payment', 'Amount']],
      body: detailedRows,
      theme: 'grid',
      headStyles: {
        fillColor: [30, 41, 59],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8.5,
        font: fontName,
        cellPadding: 2.5
      },
      bodyStyles: {
        font: fontName,
        fontSize: 8,
        textColor: [30, 41, 59],
        cellPadding: 2.2,
        overflow: 'linebreak'
      },
      columnStyles: {
        0: { cellWidth: 26 },
        1: { cellWidth: 64 },
        2: { cellWidth: 38 },
        3: { cellWidth: 22, halign: 'center' },
        4: { cellWidth: 32, halign: 'right', fontStyle: 'bold' }
      },
      didParseCell: function(data) {
        if (data.section === 'body' && data.column.index === 4) {
          const rawVal = data.cell.raw as string;
          if (rawVal.startsWith('+')) {
            data.cell.styles.textColor = [22, 163, 74];
          } else {
            data.cell.styles.textColor = [220, 38, 38];
          }
        }
      },
      margin: { top: 22, left: 14, right: 14, bottom: 18 },
      didDrawPage: function(data) {
        // For page 2 and beyond, draw running header banner
        if (data.pageNumber > 1) {
          doc.setFillColor(15, 23, 42);
          doc.rect(14, 10, 182, 2.5, 'F');
          
          doc.setFont(fontName, 'bold');
          doc.setFontSize(8.5);
          doc.setTextColor(15, 23, 42);
          doc.text('RunMoney Financial Statement • Detailed Ledger (Contd.)', 14, 17);

          doc.setDrawColor(226, 232, 240);
          doc.setLineWidth(0.4);
          doc.line(14, 19, 196, 19);
        }
      }
    });

    // 6. Running Page Footers across all pages
    const totalPages = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      
      // Bottom divider line
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.4);
      doc.line(14, 284, 196, 284);

      doc.setFont(fontName, 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);
      doc.text('RunMoney Personal Finance Tracker • Confidential Statement', 14, 288.5);
      doc.text(`Page ${i} of ${totalPages}`, 196, 288.5, { align: 'right' });
    }

    // Download PDF file
    const safeDate = new Date().toISOString().split('T')[0];
    const filename = `RunMoney_Expense_Report_${safeDate}.pdf`;
    doc.save(filename);
  }
}
