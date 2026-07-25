import React from 'react';
import { useExpenses } from '../context/ExpenseContext';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ExpenseListItem } from '../components/ui/ExpenseListItem';
import { EmptyState } from '../components/ui/EmptyState';
import { Mic, FileText, Plus, TrendingUp, TrendingDown, Wallet, Lightbulb, ArrowRight } from 'lucide-react';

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

  const recentExpenses = expenses.slice(0, 5);

  // Computed budget progress
  const monthlyBudget = settings.monthlyBudget || 25000;
  const budgetPercentage = Math.min(100, Math.round((summary.totalExpense / monthlyBudget) * 100));

  const handleManualAdd = () => {
    setActiveAddMode('manual');
    setActiveTab('add');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }} className="animate-fade-in">
      {/* Quick Voice Bar Prompt */}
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
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-income)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Mic size={18} />
          </div>
          <div>
            <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>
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

      {/* Balance Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
        {/* Total Net Balance Card */}
        <Card>
          <CardHeader>
            <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
              Total Balance
            </span>
            <Wallet size={20} color="var(--text-muted)" />
          </CardHeader>
          <CardContent>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 700, margin: '0 0 0.35rem 0' }}>
              {settings.currency}{summary.totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.825rem' }}>
              <span style={{ color: 'var(--color-income)', fontWeight: 600 }}>{summary.savingsRate}%</span>
              <span style={{ color: 'var(--text-secondary)' }}>Net savings rate</span>
            </div>
          </CardContent>
        </Card>

        {/* Total Monthly Income Card */}
        <Card>
          <CardHeader>
            <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
              Total Income
            </span>
            <TrendingUp size={20} color="var(--color-income)" />
          </CardHeader>
          <CardContent>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 700, margin: '0 0 0.35rem 0', color: 'var(--color-income)' }}>
              +{settings.currency}{summary.totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </h2>
            <span style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
              Total earned transactions
            </span>
          </CardContent>
        </Card>

        {/* Total Monthly Expenses Card */}
        <Card>
          <CardHeader>
            <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
              Total Expenses
            </span>
            <TrendingDown size={20} color="var(--color-expense)" />
          </CardHeader>
          <CardContent>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 700, margin: '0 0 0.35rem 0', color: 'var(--color-expense)' }}>
              -{settings.currency}{summary.totalExpense.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </h2>
            <span style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
              {summary.transactionCount} transactions recorded
            </span>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Budget Progress Bar Widget */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.925rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              Monthly Budget Cap
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              ({budgetPercentage}% spent)
            </span>
          </div>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            {settings.currency}{summary.totalExpense.toFixed(0)} / {settings.currency}{monthlyBudget.toLocaleString()}
          </span>
        </div>
        <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--border-color)', borderRadius: '99px', overflow: 'hidden' }}>
          <div
            style={{
              width: `${budgetPercentage}%`,
              height: '100%',
              backgroundColor: budgetPercentage > 90 ? 'var(--color-expense)' : 'var(--color-income)',
              borderRadius: '99px',
              transition: 'width 0.4s ease',
            }}
          />
        </div>
      </Card>

      {/* Quick Action Entry Shortcut Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
        <button
          onClick={() => setVoiceModalOpen(true)}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '1rem',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
            color: 'var(--text-primary)',
          }}
        >
          <Mic size={22} color="var(--color-income)" />
          <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>Voice Command</span>
        </button>

        <button
          onClick={() => setReceiptModalOpen(true)}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '1rem',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
            color: 'var(--text-primary)',
          }}
        >
          <FileText size={22} color="#3B82F6" />
          <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>Scan Receipt</span>
        </button>

        <button
          onClick={handleManualAdd}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '1rem',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
            color: 'var(--text-primary)',
          }}
        >
          <Plus size={22} color="#EC4899" />
          <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>Manual Form</span>
        </button>
      </div>

      {/* Recent Expenses List */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)' }}>Recent Transactions</h3>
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
            title="No recent expenses"
            description="Start logging your daily transactions using voice, receipt scanner, or manual entry."
            actionText="Add First Expense"
            onAction={handleManualAdd}
          />
        )}
      </div>

      {/* Dynamic Smart Insight Banner */}
      {summary.categoryBreakdown.length > 0 && (
        <Card style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
            <Lightbulb size={20} color="#F59E0B" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>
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
