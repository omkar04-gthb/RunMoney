import React, { useState } from 'react';
import { useExpenses } from '../context/ExpenseContext';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Input';
import { Mic, FileText, Plus, Check } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const AddExpense: React.FC = () => {
  const {
    addExpense,
    settings,
    setActiveTab,
    setVoiceModalOpen,
    setReceiptModalOpen,
    activeAddMode,
    setActiveAddMode
  } = useExpenses();

  const { showToast } = useToast();

  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>('Food & Dining');
  const [description, setDescription] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cash' | 'bank'>('upi');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const [isSaving, setIsSaving] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      showToast('Please enter a valid numeric amount', 'error');
      return;
    }

    setIsSaving(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 400));

      addExpense({
        amount: numericAmount,
        type,
        category: type === 'income' ? 'Salary & Income' : category,
        description: description.trim() || (type === 'income' ? 'Income Credit' : category),
        date,
        time: new Date().toTimeString().slice(0, 5),
        paymentMethod,
        source: 'manual',
      });

      setIsSuccess(true);
      await new Promise(resolve => setTimeout(resolve, 300));

      setAmount('');
      setDescription('');
      setActiveTab('home');
    } catch (err) {
      showToast('Failed to save transaction', 'error');
    } finally {
      setIsSaving(false);
      setIsSuccess(false);
    }
  };

  const categories = [
    { value: 'Food & Dining', label: 'Food & Dining' },
    { value: 'Transport', label: 'Transport' },
    { value: 'Shopping', label: 'Shopping' },
    { value: 'Bills & Utilities', label: 'Bills & Utilities' },
    { value: 'Entertainment', label: 'Entertainment' },
    { value: 'Health & Fitness', label: 'Health & Fitness' },
    { value: 'Investments', label: 'Investments' },
    { value: 'Miscellaneous', label: 'Miscellaneous' },
  ];

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }} className="animate-fade-in">
      {/* Mode Switcher Tabs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '0.4rem',
          padding: '0.35rem',
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
        }}
      >
        <button
          onClick={() => setActiveAddMode('manual')}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.4rem',
            padding: '0.55rem',
            borderRadius: 'var(--radius-sm)',
            border: 'none',
            backgroundColor: activeAddMode === 'manual' ? 'var(--btn-primary-bg)' : 'transparent',
            color: activeAddMode === 'manual' ? 'var(--btn-primary-text)' : 'var(--text-secondary)',
            fontWeight: 500,
            fontSize: '0.875rem',
            cursor: 'pointer',
          }}
        >
          <Plus size={16} />
          <span>Manual Entry</span>
        </button>

        <button
          onClick={() => setVoiceModalOpen(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.4rem',
            padding: '0.55rem',
            borderRadius: 'var(--radius-sm)',
            border: 'none',
            backgroundColor: 'transparent',
            color: 'var(--color-income)',
            fontWeight: 500,
            fontSize: '0.875rem',
            cursor: 'pointer',
          }}
        >
          <Mic size={16} />
          <span>Voice Input</span>
        </button>

        <button
          onClick={() => setReceiptModalOpen(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.4rem',
            padding: '0.55rem',
            borderRadius: 'var(--radius-sm)',
            border: 'none',
            backgroundColor: 'transparent',
            color: '#3B82F6',
            fontWeight: 500,
            fontSize: '0.875rem',
            cursor: 'pointer',
          }}
        >
          <FileText size={16} />
          <span>Scan Receipt</span>
        </button>
      </div>

      {/* Main Manual Add Card */}
      <Card>
        <CardHeader>
          <CardTitle>Record Transaction</CardTitle>
          {/* Income vs Expense Toggle */}
          <div style={{ display: 'flex', gap: '0.25rem', backgroundColor: 'var(--bg-primary)', padding: '0.2rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
            <button
              type="button"
              onClick={() => setType('expense')}
              style={{
                padding: '0.3rem 0.75rem',
                fontSize: '0.8rem',
                fontWeight: 600,
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                backgroundColor: type === 'expense' ? 'var(--color-expense)' : 'transparent',
                color: type === 'expense' ? '#FFFFFF' : 'var(--text-secondary)',
                cursor: 'pointer',
              }}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              style={{
                padding: '0.3rem 0.75rem',
                fontSize: '0.8rem',
                fontWeight: 600,
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                backgroundColor: type === 'income' ? 'var(--color-income)' : 'transparent',
                color: type === 'income' ? '#FFFFFF' : 'var(--text-secondary)',
                cursor: 'pointer',
              }}
            >
              Income
            </button>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <Input
              label={`Amount (${settings.currency})`}
              type="number"
              step="any"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="0.00"
              required
              autoFocus
            />

            {type === 'expense' && (
              <Select
                label="Category"
                value={category}
                onChange={e => setCategory(e.target.value)}
                options={categories}
              />
            )}

            <Input
              label="Description / Merchant Name"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder={type === 'expense' ? 'e.g. Starbucks Coffee, Petrol' : 'e.g. Monthly Salary'}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <Input
                label="Date"
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
              />
              <Select
                label="Payment Method"
                value={paymentMethod}
                onChange={e => setPaymentMethod(e.target.value as any)}
                options={[
                  { value: 'upi', label: 'UPI' },
                  { value: 'card', label: 'Credit/Debit Card' },
                  { value: 'cash', label: 'Cash' },
                  { value: 'bank', label: 'Bank Transfer' },
                ]}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
              <Button type="button" variant="outline" onClick={() => setActiveTab('home')}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                isLoading={isSaving}
                disabled={isSaving}
                leftIcon={<Check size={16} />}
              >
                {isSaving ? 'Saving Transaction...' : isSuccess ? 'Saved!' : 'Save Transaction'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
