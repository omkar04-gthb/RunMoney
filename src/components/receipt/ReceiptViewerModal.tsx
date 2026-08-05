import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Expense } from '../../types/expense';
import { FileText, Calendar, Tag, CreditCard, Download } from 'lucide-react';
import { useExpenses } from '../../context/ExpenseContext';

interface ReceiptViewerModalProps {
  expense: Expense | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ReceiptViewerModal: React.FC<ReceiptViewerModalProps> = ({
  expense,
  isOpen,
  onClose,
}) => {
  const { settings } = useExpenses();
  if (!expense || !isOpen) return null;

  const handleDownload = () => {
    if (!expense.receiptImage) return;
    const link = document.createElement('a');
    link.href = expense.receiptImage;
    link.download = `Receipt_${expense.description || expense.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatPayment = (method: string) => {
    switch (method) {
      case 'upi': return 'UPI';
      case 'card': return 'Credit/Debit Card';
      case 'cash': return 'Cash';
      case 'bank': return 'Bank Transfer';
      default: return 'Other';
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Scanned Receipt Attachment">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Expense Info Summary Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.85rem 1rem',
            backgroundColor: 'var(--bg-primary)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            <span style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {expense.description || expense.category}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Calendar size={13} /> {expense.date}
              </span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Tag size={13} /> {expense.category}
              </span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <CreditCard size={13} /> {formatPayment(expense.paymentMethod)}
              </span>
            </div>
          </div>
          <span style={{ fontSize: '1.15rem', fontWeight: 800, color: expense.type === 'income' ? 'var(--color-income)' : 'var(--color-expense)' }}>
            {expense.type === 'income' ? '+' : '-'}{settings.currency}{expense.amount.toFixed(2)}
          </span>
        </div>

        {/* Receipt Image Display */}
        <div
          style={{
            position: 'relative',
            maxHeight: '400px',
            overflow: 'auto',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            backgroundColor: '#000000',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0.5rem',
          }}
        >
          {expense.receiptImage ? (
            <img
              src={expense.receiptImage}
              alt="Scanned Receipt"
              style={{
                maxWidth: '100%',
                maxHeight: '380px',
                objectFit: 'contain',
                borderRadius: '4px',
              }}
            />
          ) : (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#9CA3AF' }}>
              <FileText size={48} style={{ opacity: 0.5, marginBottom: '0.5rem' }} />
              <p style={{ margin: 0, fontSize: '0.875rem' }}>No receipt image attachment available</p>
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
          {expense.receiptImage ? (
            <Button variant="outline" size="sm" leftIcon={<Download size={15} />} onClick={handleDownload}>
              Download Image
            </Button>
          ) : <div />}
          <Button variant="primary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};
