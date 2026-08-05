import React, { useState } from 'react';
import { useExpenses } from '../../context/ExpenseContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { AlertTriangle, AlertCircle, CheckCircle2, Edit3, Target, Wallet } from 'lucide-react';

interface BudgetWidgetProps {
  compact?: boolean;
}

export const BudgetWidget: React.FC<BudgetWidgetProps> = ({ compact = false }) => {
  const { summary, settings, updateSettings } = useExpenses();
  const [showEditModal, setShowEditModal] = useState(false);
  const [budgetValue, setBudgetValue] = useState<string>(settings.monthlyBudget.toString());

  const monthlyBudget = settings.monthlyBudget || 25000;
  const spent = summary.totalExpense;
  const remaining = monthlyBudget - spent;
  const percentage = Math.round((spent / monthlyBudget) * 100);
  const clampedPercentage = Math.min(100, Math.max(0, percentage));

  const handleSave = () => {
    const val = parseFloat(budgetValue);
    if (!isNaN(val) && val > 0) {
      updateSettings({ monthlyBudget: val });
      setShowEditModal(false);
    }
  };

  // Determine progress color & status tier
  let progressColor = '#10B981'; // Green
  let statusBadgeColor = 'var(--color-income-bg)';
  let statusTextColor = 'var(--color-income)';

  if (percentage >= 100) {
    progressColor = '#EF4444'; // Red
    statusBadgeColor = 'var(--color-expense-bg)';
    statusTextColor = 'var(--color-expense)';
  } else if (percentage >= 90) {
    progressColor = '#F97316'; // Orange
    statusBadgeColor = 'rgba(249, 115, 22, 0.12)';
    statusTextColor = '#F97316';
  } else if (percentage >= 80) {
    progressColor = '#F59E0B'; // Amber
    statusBadgeColor = 'rgba(245, 158, 11, 0.12)';
    statusTextColor = '#F59E0B';
  }

  return (
    <Card style={{ padding: '1.25rem' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Top Header Row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: statusBadgeColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: statusTextColor,
              }}
            >
              <Target size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                Monthly Spending Budget
              </h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {percentage}% of {settings.currency}{monthlyBudget.toLocaleString()} spent
              </span>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Edit3 size={14} />}
            onClick={() => {
              setBudgetValue(settings.monthlyBudget.toString());
              setShowEditModal(true);
            }}
          >
            Edit Limit
          </Button>
        </div>

        {/* Amount Row: Used vs Remaining */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', paddingTop: '0.25rem' }}>
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
              Spent So Far
            </span>
            <h4 style={{ margin: '0.15rem 0 0 0', fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {settings.currency}{spent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h4>
          </div>

          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
              {remaining >= 0 ? 'Remaining Budget' : 'Over Budget By'}
            </span>
            <h4
              style={{
                margin: '0.15rem 0 0 0',
                fontSize: '1.25rem',
                fontWeight: 700,
                color: remaining >= 0 ? 'var(--color-income)' : 'var(--color-expense)',
              }}
            >
              {settings.currency}{Math.abs(remaining).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h4>
          </div>
        </div>

        {/* Progress Bar */}
        <div>
          <div
            style={{
              width: '100%',
              height: '10px',
              backgroundColor: 'var(--border-color)',
              borderRadius: '99px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${clampedPercentage}%`,
                height: '100%',
                backgroundColor: progressColor,
                borderRadius: '99px',
                transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            />
          </div>
        </div>

        {/* Dynamic Warning Banners based on Thresholds */}
        {!compact && percentage >= 80 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              padding: '0.75rem 0.9rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor:
                percentage >= 100
                  ? 'var(--color-expense-bg)'
                  : percentage >= 90
                  ? 'rgba(249, 115, 22, 0.1)'
                  : 'rgba(245, 158, 11, 0.1)',
              border: `1px solid ${
                percentage >= 100
                  ? 'rgba(239, 68, 68, 0.3)'
                  : percentage >= 90
                  ? 'rgba(249, 115, 22, 0.3)'
                  : 'rgba(245, 158, 11, 0.3)'
              }`,
            }}
          >
            {percentage >= 100 ? (
              <AlertCircle size={18} color="#EF4444" style={{ flexShrink: 0 }} />
            ) : percentage >= 90 ? (
              <AlertTriangle size={18} color="#F97316" style={{ flexShrink: 0 }} />
            ) : (
              <AlertTriangle size={18} color="#F59E0B" style={{ flexShrink: 0 }} />
            )}

            <div style={{ flex: 1, fontSize: '0.825rem' }}>
              {percentage >= 100 ? (
                <span style={{ color: '#EF4444', fontWeight: 600 }}>
                  Critical Limit Reached! You have exceeded your monthly budget cap by {settings.currency}
                  {Math.abs(remaining).toFixed(2)}.
                </span>
              ) : percentage >= 90 ? (
                <span style={{ color: '#F97316', fontWeight: 600 }}>
                  High Spending Warning! You have consumed {percentage}% of your monthly budget.
                </span>
              ) : (
                <span style={{ color: '#F59E0B', fontWeight: 600 }}>
                  Budget Alert: You have used {percentage}% of your monthly budget limit.
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Edit Budget Modal */}
      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="Set Monthly Budget">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Enter your target spending limit for the month. RunMoney will track your expenses and warn you at 80%, 90%, and 100% threshold limits.
          </p>
          <Input
            label={`Monthly Budget Limit (${settings.currency})`}
            type="number"
            value={budgetValue}
            onChange={e => setBudgetValue(e.target.value)}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <Button variant="outline" onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave}>
              Save Budget
            </Button>
          </div>
        </div>
      </Modal>
    </Card>
  );
};
