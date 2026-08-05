import React, { useState } from 'react';
import { Expense } from '../../types/expense';
import { CategoryIcon } from './CategoryIcon';
import { Mic, FileText, Edit2, Trash2, Paperclip } from 'lucide-react';
import { useExpenses } from '../../context/ExpenseContext';
import { ReceiptViewerModal } from '../receipt/ReceiptViewerModal';

export interface ExpenseListItemProps {
  expense: Expense;
  onEdit?: (expense: Expense) => void;
  onDelete?: (id: string) => void;
}

export const ExpenseListItem: React.FC<ExpenseListItemProps> = ({
  expense,
  onEdit,
  onDelete,
}) => {
  const { settings, deleteExpense, setEditingExpense } = useExpenses();
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  const isIncome = expense.type === 'income';

  const handleEdit = () => {
    if (onEdit) onEdit(expense);
    else setEditingExpense(expense);
  };

  const handleDelete = () => {
    if (onDelete) onDelete(expense.id);
    else deleteExpense(expense.id);
  };

  const formatPayment = (method: string) => {
    switch (method) {
      case 'upi': return 'UPI';
      case 'card': return 'Card';
      case 'cash': return 'Cash';
      case 'bank': return 'Bank';
      default: return 'Other';
    }
  };

  return (
    <>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.85rem 1rem',
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          marginBottom: '0.6rem',
          transition: 'background-color var(--transition-fast)',
        }}
        className="run-expense-item"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', overflow: 'hidden' }}>
          <CategoryIcon category={expense.category} size={20} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
              <span
                style={{
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  fontSize: '0.95rem',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {expense.description || expense.category}
              </span>
              {expense.isDemo && (
                <span
                  style={{
                    fontSize: '0.7rem',
                    padding: '0.1rem 0.35rem',
                    borderRadius: '4px',
                    backgroundColor: 'var(--border-color)',
                    color: 'var(--text-secondary)',
                    fontWeight: 500,
                  }}
                >
                  Demo
                </span>
              )}
              {/* Receipt Attachment Thumbnail Badge */}
              {expense.receiptImage && (
                <button
                  onClick={() => setShowReceiptModal(true)}
                  title="View Attached Receipt"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    padding: '0.15rem 0.45rem',
                    borderRadius: '4px',
                    border: '1px solid #3B82F6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    color: '#3B82F6',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <Paperclip size={11} />
                  <span>Receipt</span>
                </button>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              <span>{expense.date}</span>
              <span>•</span>
              <span style={{ textTransform: 'uppercase', letterSpacing: '0.03em' }}>{formatPayment(expense.paymentMethod)}</span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                {expense.source === 'voice' && <span title="Voice Command"><Mic size={12} /></span>}
                {expense.source === 'receipt' && <span title="Receipt Scan"><FileText size={12} /></span>}
                <span style={{ textTransform: 'capitalize' }}>{expense.source}</span>
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexShrink: 0 }}>
          <span
            style={{
              fontWeight: 700,
              fontSize: '1rem',
              color: isIncome ? 'var(--color-income)' : 'var(--color-expense)',
            }}
          >
            {isIncome ? '+' : '-'}{settings.currency}{expense.amount.toFixed(2)}
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <button
              onClick={handleEdit}
              title="Edit Transaction"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                padding: '0.35rem',
                borderRadius: 'var(--radius-sm)',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Edit2 size={15} />
            </button>
            <button
              onClick={handleDelete}
              title="Delete Transaction"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                padding: '0.35rem',
                borderRadius: 'var(--radius-sm)',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Receipt Viewer Modal */}
      {expense.receiptImage && (
        <ReceiptViewerModal
          expense={expense}
          isOpen={showReceiptModal}
          onClose={() => setShowReceiptModal(false)}
        />
      )}
    </>
  );
};
