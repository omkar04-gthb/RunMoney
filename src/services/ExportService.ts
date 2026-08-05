import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Expense } from '../types/expense';

export interface PDFExportOptions {
  currency?: string;
  reportTitle?: string;
  dateRangeLabel?: string;
}

export class ExportService {
  /**
   * Export expense records to CSV format
   */
  public static exportToCSV(expenses: Expense[], currency = '₹'): void {
    if (!expenses.length) return;

    const headers = [
      'ID',
      'Date',
      'Time',
      'Type',
      'Category',
      'Description',
      'Amount',
      'Currency',
      'Payment Method',
      'Source',
      'Is Demo'
    ];

    const rows = expenses.map(item => [
      item.id,
      item.date,
      item.time || '00:00',
      item.type,
      `"${(item.category || '').replace(/"/g, '""')}"`,
      `"${(item.description || '').replace(/"/g, '""')}"`,
      item.amount,
      currency,
      item.paymentMethod,
      item.source,
      item.isDemo ? 'Yes' : 'No'
    ]);

    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `RunMoney_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /**
   * Format currency value
   */
  private static formatCurrency(amount: number, currency = '₹'): string {
    return `${currency}${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  /**
   * Format a date string (YYYY-MM-DD) to a human-readable format
   */
  private static formatDate(dateStr: string): string {
    if (!dateStr) return '—';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const [year, month, day] = parts;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${day} ${months[parseInt(month, 10) - 1]} ${year}`;
  }

  /**
   * Generate and download a professional A4 PDF expense report directly
   */
  public static exportToPDF(
    expenses: Expense[],
    currency = '₹',
    options: PDFExportOptions = {}
  ): void {
    if (!expenses.length) return;

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    // Title & Header Branding
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(17, 24, 39);
    doc.text('RunMoney Expense Report', 14, 20);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(107, 114, 128);
    doc.text('Personal Finance Tracker • Professional Expense Ledger', 14, 25);

    // Meta Information (Right Aligned)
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

    doc.setFontSize(9);
    doc.setTextColor(55, 65, 81);
    doc.text(`Generated: ${generatedOn}`, 196, 18, { align: 'right' });
    doc.text(`Date Range: ${dateRange}`, 196, 23, { align: 'right' });
    doc.text(`Total Records: ${expenses.length}`, 196, 28, { align: 'right' });

    // Top Divider Line
    doc.setDrawColor(229, 231, 235);
    doc.setLineWidth(0.5);
    doc.line(14, 32, 196, 32);

    // Compute Expense & Income Totals
    const expenseItems = expenses.filter(e => e.type === 'expense');
    const incomeItems = expenses.filter(e => e.type === 'income');
    const totalExpense = expenseItems.reduce((sum, e) => sum + e.amount, 0);
    const totalIncome = incomeItems.reduce((sum, e) => sum + e.amount, 0);
    const netBalance = totalIncome - totalExpense;

    // Executive Summary Cards
    doc.setFillColor(249, 250, 251);
    doc.roundedRect(14, 36, 56, 22, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(107, 114, 128);
    doc.text('TOTAL INCOME', 18, 42);
    doc.setFontSize(12);
    doc.setTextColor(22, 163, 74);
    doc.text(ExportService.formatCurrency(totalIncome, currency), 18, 51);

    doc.setFillColor(249, 250, 251);
    doc.roundedRect(77, 36, 56, 22, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(107, 114, 128);
    doc.text('TOTAL EXPENSES', 81, 42);
    doc.setFontSize(12);
    doc.setTextColor(220, 38, 38);
    doc.text(ExportService.formatCurrency(totalExpense, currency), 81, 51);

    doc.setFillColor(249, 250, 251);
    doc.roundedRect(140, 36, 56, 22, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(107, 114, 128);
    doc.text('NET BALANCE', 144, 42);
    doc.setFontSize(12);
    doc.setTextColor(netBalance >= 0 ? 22 : 220, netBalance >= 0 ? 163 : 38, netBalance >= 0 ? 74 : 38);
    doc.text((netBalance >= 0 ? '+' : '') + ExportService.formatCurrency(netBalance, currency), 144, 51);

    // Section 1: Category-Wise Summary
    let startY = 65;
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
        totalExpense > 0 ? `${((data.amount / totalExpense) * 100).toFixed(1)}%` : '0%',
        ExportService.formatCurrency(data.amount, currency)
      ]);

    if (categorySummaryRows.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(17, 24, 39);
      doc.text('Category-Wise Expense Summary', 14, startY);

      autoTable(doc, {
        startY: startY + 3,
        head: [['Category', 'Count', '% Share', 'Amount']],
        body: categorySummaryRows,
        foot: [['Total Expenses', expenseItems.length.toString(), '100%', ExportService.formatCurrency(totalExpense, currency)]],
        theme: 'striped',
        headStyles: { fillColor: [31, 41, 55], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
        footStyles: { fillColor: [243, 244, 246], textColor: [17, 24, 39], fontStyle: 'bold', fontSize: 9 },
        columnStyles: {
          0: { cellWidth: 70 },
          1: { halign: 'center', cellWidth: 30 },
          2: { halign: 'right', cellWidth: 36 },
          3: { halign: 'right', cellWidth: 46 }
        },
        styles: { fontSize: 8.5, cellPadding: 2.5 },
        margin: { left: 14, right: 14 }
      });

      startY = (doc as any).lastAutoTable.finalY + 10;
    }

    // Section 2: Detailed Expense Table
    // Columns: Date, Description, Category, Payment Method, Amount
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(17, 24, 39);
    doc.text('Detailed Transaction Ledger', 14, startY);

    const formatPayment = (method: string) => {
      switch (method) {
        case 'upi': return 'UPI';
        case 'card': return 'Card';
        case 'cash': return 'Cash';
        case 'bank': return 'Bank';
        default: return 'Other';
      }
    };

    const sortedExpenses = [...expenses].sort(
      (a, b) => new Date(b.date + 'T' + (b.time || '00:00')).getTime()
               - new Date(a.date + 'T' + (a.time || '00:00')).getTime()
    );

    const detailedRows = sortedExpenses.map(e => [
      ExportService.formatDate(e.date),
      e.description || e.category,
      e.category,
      formatPayment(e.paymentMethod),
      (e.type === 'income' ? '+' : '-') + ExportService.formatCurrency(e.amount, currency)
    ]);

    autoTable(doc, {
      startY: startY + 3,
      head: [['Date', 'Description', 'Category', 'Payment Method', 'Amount']],
      body: detailedRows,
      theme: 'grid',
      headStyles: { fillColor: [17, 24, 39], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
      columnStyles: {
        0: { cellWidth: 30 },
        1: { cellWidth: 62 },
        2: { cellWidth: 40 },
        3: { cellWidth: 25, halign: 'center' },
        4: { cellWidth: 25, halign: 'right' }
      },
      styles: { fontSize: 8, cellPadding: 2.5, overflow: 'linebreak' },
      didParseCell: function(data) {
        if (data.section === 'body' && data.column.index === 4) {
          const val = data.cell.raw as string;
          if (val.startsWith('+')) {
            data.cell.styles.textColor = [22, 163, 74];
            data.cell.styles.fontStyle = 'bold';
          } else {
            data.cell.styles.textColor = [220, 38, 38];
            data.cell.styles.fontStyle = 'bold';
          }
        }
      },
      margin: { left: 14, right: 14 }
    });

    // Page Numbering Footer
    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(156, 163, 175);
      doc.text(`RunMoney Personal Finance Tracker • Page ${i} of ${pageCount}`, 105, 287, { align: 'center' });
    }

    // Trigger direct PDF file download
    const filename = `RunMoney_Expense_Report_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(filename);
  }
}
