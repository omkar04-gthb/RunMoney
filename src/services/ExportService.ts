import { Expense } from '../types/expense';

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
   * Export expense records to formatted JSON format
   */
  public static exportToJSON(expenses: Expense[]): void {
    if (!expenses.length) return;

    const exportData = {
      app: 'RunMoney',
      exportedAt: new Date().toISOString(),
      recordCount: expenses.length,
      expenses: expenses
    };

    const jsonString = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `RunMoney_Backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
