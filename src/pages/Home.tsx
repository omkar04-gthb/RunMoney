import React from 'react';
import { useExpenses } from '../context/ExpenseContext';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ExpenseListItem } from '../components/ui/ExpenseListItem';
import { EmptyState } from '../components/ui/EmptyState';
import { BudgetWidget } from '../components/budget/BudgetWidget';
import {
  Mic,
  FileText,
  Plus,
  TrendingUp,
  TrendingDown,
  Wallet,
  Calendar,
  CreditCard,
  ArrowRight,
  Lightbulb,
  DollarSign
} from 'lucide-react';

export const Home: React.FC = () => {
  const {
    summary,
    expenses,
    settings,
    setActiveTab,
    setVoiceModalOpen,
    setReceiptModalOpen,
    setActiveAddMode
  } = useExpenses();

  const todayStr = new Date().toISOString().split('T')[0];
  const currentMonthStr = todayStr.substring(0, 7); // YYYY-MM

  // Computed Today's Expenses
  const todayExpenses = expenses
    .filter(e => e.type === 'expense' && e.date === todayStr)
    .reduce((sum, e) => sum + e.amount, 0);

  // Computed This Month's Expenses
  const monthExpenses = expenses
    .filter(e => e.type === 'expense' && e.date && e.date.startsWith(currentMonthStr))
    .reduce((sum, e) => sum + e.amount, 0);

  const monthlyBudget = settings.monthlyBudget || 25000;
  const budgetRemaining = monthlyBudget - monthExpenses;
  const recentExpenses = expenses.slice(0, 5);

  const handleManualAdd = () => {
    setActiveAddMode('manual');
    setActiveTab('add');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }} className="animate-fade-in">
      {/* Quick Voice & Action Banner */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.85rem 1.25rem',
          backgroundColor: 'var(--color-income-bg)',
          border: '1px solid rgba(34, 197, 94, 0.3)',
          borderRadius: 'var(--radius-lg)',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-income)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Mic size={20} />
          </div>
          <div>
            <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Quick Voice Logging
            </h4>
            <p style={{ margin: 0, fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
              Try saying: "Spent {settings.currency}200 on lunch" or "पेट्रोल ५०० रुपये"
            </p>
          </div>
        </div>
        <Button variant="primary" size="sm" onClick={() => setVoiceModalOpen(true)}>
          Speak Expense
        </Button>
      </div>

      {/* Fintech Smart Dashboard Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        {/* Today's Expenses Card */}
        <Card>
          <CardHeader>
            <span style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Today's Expenses
            </span>
            <div style={{ padding: '0.4rem', borderRadius: 'var(--radius-md)', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#EF4444' }}>
              <Calendar size={18} />
            </div>
          </CardHeader>
          <CardContent>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 700, margin: '0 0 0.25rem 0', color: 'var(--color-expense)' }}>
              -{settings.currency}{todayExpenses.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
            <span style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>
              Logged for {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
            </span>
          </CardContent>
        </Card>

        {/* This Month's Expenses Card */}
        <Card>
          <CardHeader>
            <span style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              This Month's Expenses
            </span>
            <div style={{ padding: '0.4rem', borderRadius: 'var(--radius-md)', backgroundColor: 'rgba(249, 115, 22, 0.1)', color: '#F97316' }}>
              <CreditCard size={18} />
            </div>
          </CardHeader>
          <CardContent>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 700, margin: '0 0 0.25rem 0', color: 'var(--text-primary)' }}>
              {settings.currency}{monthExpenses.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
            <span style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>
              Current month total
            </span>
          </CardContent>
        </Card>

        {/* Budget Remaining Card */}
        <Card>
          <CardHeader>
            <span style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Budget Remaining
            </span>
            <div
              style={{
                padding: '0.4rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: budgetRemaining >= 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                color: budgetRemaining >= 0 ? '#10B981' : '#EF4444',
              }}
            >
              <DollarSign size={18} />
            </div>
          </CardHeader>
          <CardContent>
            <h2
              style={{
                fontSize: '1.6rem',
                fontWeight: 700,
                margin: '0 0 0.25rem 0',
                color: budgetRemaining >= 0 ? 'var(--color-income)' : 'var(--color-expense)',
              }}
            >
              {settings.currency}{Math.abs(budgetRemaining).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
            <span style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>
              {budgetRemaining >= 0 ? 'Left to spend' : 'Over limit'}
            </span>
          </CardContent>
        </Card>

        {/* Total Net Balance & Savings Card */}
        <Card>
          <CardHeader>
            <span style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Net Balance / Savings
            </span>
            <div style={{ padding: '0.4rem', borderRadius: 'var(--radius-md)', backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#3B82F6' }}>
              <Wallet size={18} />
            </div>
          </CardHeader>
          <CardContent>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 700, margin: '0 0 0.25rem 0', color: 'var(--text-primary)' }}>
              {settings.currency}{summary.totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.775rem' }}>
              <span style={{ color: 'var(--color-income)', fontWeight: 700 }}>{summary.savingsRate}%</span>
              <span style={{ color: 'var(--text-secondary)' }}>savings rate</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Budget System Component */}
      <BudgetWidget />

      {/* Quick Entry Action Buttons */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
        <button
          onClick={() => setVoiceModalOpen(true)}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.9rem',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
            color: 'var(--text-primary)',
            transition: 'transform 0.15s ease',
          }}
        >
          <Mic size={22} color="var(--color-income)" />
          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Voice Entry</span>
        </button>

        <button
          onClick={() => setReceiptModalOpen(true)}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.9rem',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
            color: 'var(--text-primary)',
            transition: 'transform 0.15s ease',
          }}
        >
          <FileText size={22} color="#3B82F6" />
          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Scan Receipt</span>
        </button>

        <button
          onClick={handleManualAdd}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.9rem',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
            color: 'var(--text-primary)',
            transition: 'transform 0.15s ease',
          }}
        >
          <Plus size={22} color="#EC4899" />
          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Manual Form</span>
        </button>
      </div>

      {/* Recent Transactions Section */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
            Recent Transactions
          </h3>
          {recentExpenses.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              rightIcon={<ArrowRight size={14} />}
              onClick={() => setActiveTab('history')}
            >
              View All
            </Button>
          )}
        </div>

        {recentExpenses.length > 0 ? (
          <div>
            {recentExpenses.map(item => (
              <ExpenseListItem key={item.id} expense={item} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No transactions logged yet"
            description="Start logging your daily transactions using voice, receipt scanner, or manual entry."
            actionText="Add Expense"
            onAction={handleManualAdd}
          />
        )}
      </div>

      {/* Smart Insight Banner */}
      {summary.categoryBreakdown.length > 0 && (
        <Card style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
            <Lightbulb size={20} color="#F59E0B" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                Smart Financial Insight
              </h4>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Your top spending category is <strong>{summary.categoryBreakdown[0].category}</strong> representing{' '}
                <strong>{summary.categoryBreakdown[0].percentage}%</strong> of total monthly expenses ({settings.currency}
                {summary.categoryBreakdown[0].amount.toFixed(2)}).
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
