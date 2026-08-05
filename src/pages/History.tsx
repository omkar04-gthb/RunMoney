import React, { useState } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import { Card } from '../components/ui/Card';
import { Input, Select } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { ExpenseListItem } from '../components/ui/ExpenseListItem';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { ExportService } from '../services/ExportService';
import { Expense, PaymentMethod } from '../types/expense';
import { Search, Download, Filter, SlidersHorizontal, Check } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const HistoryPage: React.FC = () => {
  const {
    filteredExpenses,
    expenses,
    filters,
    setFilters,
    settings,
    editingExpense,
    setEditingExpense,
    updateExpense,
    setActiveTab
  } = useExpenses();

  const { showToast } = useToast();
  const [showFilterModal, setShowFilterModal] = useState(false);

  // Edit form state
  const [editAmount, setEditAmount] = useState<string>('');
  const [editCategory, setEditCategory] = useState<string>('');
  const [editDescription, setEditDescription] = useState<string>('');
  const [editPaymentMethod, setEditPaymentMethod] = useState<PaymentMethod>('card');
  const [editDate, setEditDate] = useState<string>('');

  const openEditModal = (expense: Expense) => {
    setEditingExpense(expense);
    setEditAmount(expense.amount.toString());
    setEditCategory(expense.category);
    setEditDescription(expense.description);
    setEditPaymentMethod(expense.paymentMethod);
    setEditDate(expense.date);
  };

  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const handleSaveEdit = async () => {
    if (!editingExpense || isSavingEdit) return;
    const numVal = parseFloat(editAmount);
    if (isNaN(numVal) || numVal <= 0) {
      showToast('Please enter a valid amount', 'error');
      return;
    }

    setIsSavingEdit(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 350));
      updateExpense(editingExpense.id, {
        amount: numVal,
        category: editCategory,
        description: editDescription,
        paymentMethod: editPaymentMethod,
        date: editDate,
      });
      setEditingExpense(null);
    } catch (err) {
      showToast('Failed to update record', 'error');
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleExportCSV = () => {
    ExportService.exportToCSV(filteredExpenses, settings.currency);
    showToast(`Exported ${filteredExpenses.length} transactions to CSV`, 'success');
  };

  const handleExportPDF = () => {
    let dateRangeLabel: string | undefined = undefined;
    if (filters.startDate && filters.endDate) {
      dateRangeLabel = `${filters.startDate} to ${filters.endDate}`;
    } else if (filters.startDate) {
      dateRangeLabel = `From ${filters.startDate}`;
    } else if (filters.endDate) {
      dateRangeLabel = `Until ${filters.endDate}`;
    }
    ExportService.exportToPDF(filteredExpenses, settings.currency, { dateRangeLabel });
    showToast(`Generated A4 PDF report for ${filteredExpenses.length} transactions`, 'success');
  };

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'Food & Dining', label: 'Food & Dining' },
    { value: 'Transport', label: 'Transport' },
    { value: 'Shopping', label: 'Shopping' },
    { value: 'Bills & Utilities', label: 'Bills & Utilities' },
    { value: 'Entertainment', label: 'Entertainment' },
    { value: 'Health & Fitness', label: 'Health & Fitness' },
    { value: 'Salary & Income', label: 'Salary & Income' },
    { value: 'Investments', label: 'Investments' },
    { value: 'Miscellaneous', label: 'Miscellaneous' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }} className="animate-fade-in">
      {/* Header Bar with Search & Export Actions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
              Transaction History
            </h2>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Showing {filteredExpenses.length} of {expenses.length} records
            </p>
          </div>

          {/* Export Action Buttons */}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Download size={14} />}
              onClick={handleExportCSV}
              disabled={filteredExpenses.length === 0}
            >
              CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Download size={14} />}
              onClick={handleExportPDF}
              disabled={filteredExpenses.length === 0}
            >
              PDF
            </Button>
          </div>
        </div>

        {/* Search Bar & Quick Filters */}
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ flex: 1 }}>
            <Input
              placeholder="Search expenses by title, merchant, amount..."
              leftIcon={<Search size={16} />}
              value={filters.searchQuery}
              onChange={e => setFilters(prev => ({ ...prev, searchQuery: e.target.value }))}
            />
          </div>
          <Button
            variant="outline"
            leftIcon={<SlidersHorizontal size={16} />}
            onClick={() => setShowFilterModal(true)}
          >
            Filters
          </Button>
        </div>
      </div>

      {/* Expense List */}
      {filteredExpenses.length > 0 ? (
        <div>
          {filteredExpenses.map(item => (
            <ExpenseListItem key={item.id} expense={item} onEdit={openEditModal} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Filter size={42} strokeWidth={1.5} />}
          title="No Transactions Match Filters"
          description="Try clearing your search query or adjusting your category/date filters."
          actionText="Clear Filters"
          onAction={() =>
            setFilters({
              searchQuery: '',
              category: 'all',
              type: 'all',
              source: 'all',
              startDate: '',
              endDate: '',
              sortBy: 'date-desc',
            })
          }
        />
      )}

      {/* Filter Adjustments Modal */}
      <Modal isOpen={showFilterModal} onClose={() => setShowFilterModal(false)} title="Filter & Sort Options">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Select
            label="Transaction Type"
            value={filters.type}
            onChange={e => setFilters(prev => ({ ...prev, type: e.target.value as any }))}
            options={[
              { value: 'all', label: 'All Types (Expenses & Income)' },
              { value: 'expense', label: 'Expenses Only' },
              { value: 'income', label: 'Income Only' },
            ]}
          />

          <Select
            label="Category"
            value={filters.category}
            onChange={e => setFilters(prev => ({ ...prev, category: e.target.value }))}
            options={categories}
          />

          <Select
            label="Entry Source"
            value={filters.source}
            onChange={e => setFilters(prev => ({ ...prev, source: e.target.value as any }))}
            options={[
              { value: 'all', label: 'All Sources (Voice, Receipt, Manual)' },
              { value: 'voice', label: 'Voice Commands' },
              { value: 'receipt', label: 'Receipt Scans' },
              { value: 'manual', label: 'Manual Input' },
            ]}
          />

          <Select
            label="Sort Order"
            value={filters.sortBy}
            onChange={e => setFilters(prev => ({ ...prev, sortBy: e.target.value as any }))}
            options={[
              { value: 'date-desc', label: 'Newest First' },
              { value: 'date-asc', label: 'Oldest First' },
              { value: 'amount-desc', label: 'Highest Amount' },
              { value: 'amount-asc', label: 'Lowest Amount' },
            ]}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <Button
              variant="outline"
              onClick={() => {
                setFilters({
                  searchQuery: '',
                  category: 'all',
                  type: 'all',
                  source: 'all',
                  startDate: '',
                  endDate: '',
                  sortBy: 'date-desc',
                });
                setShowFilterModal(false);
              }}
            >
              Reset All
            </Button>
            <Button variant="primary" onClick={() => setShowFilterModal(false)}>
              Apply Filters
            </Button>
          </div>
        </div>
      </Modal>

      {/* Edit Transaction Modal */}
      <Modal isOpen={!!editingExpense} onClose={() => setEditingExpense(null)} title="Edit Transaction">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Input
            label={`Amount (${settings.currency})`}
            type="number"
            value={editAmount}
            onChange={e => setEditAmount(e.target.value)}
          />
          <Select
            label="Category"
            value={editCategory}
            onChange={e => setEditCategory(e.target.value)}
            options={categories.filter(c => c.value !== 'all')}
          />
          <Input
            label="Description / Note"
            value={editDescription}
            onChange={e => setEditDescription(e.target.value)}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <Input
              label="Date"
              type="date"
              value={editDate}
              onChange={e => setEditDate(e.target.value)}
            />
            <Select
              label="Payment Method"
              value={editPaymentMethod}
              onChange={e => setEditPaymentMethod(e.target.value as any)}
              options={[
                { value: 'upi', label: 'UPI' },
                { value: 'card', label: 'Card' },
                { value: 'cash', label: 'Cash' },
                { value: 'bank', label: 'Bank Transfer' },
              ]}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <Button variant="outline" onClick={() => setEditingExpense(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              isLoading={isSavingEdit}
              disabled={isSavingEdit}
              leftIcon={<Check size={16} />}
              onClick={handleSaveEdit}
            >
              {isSavingEdit ? 'Updating...' : 'Update Record'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
