import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useExpenses } from '../context/ExpenseContext';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { ExportService } from '../services/ExportService';
import { Sun, Moon, Monitor, DollarSign, Database, Trash2, RefreshCw, Volume2, ShieldCheck, Download } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const SettingsPage: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const { settings, updateSettings, clearUserData, resetDemoData, expenses } = useExpenses();
  const { showToast } = useToast();

  const [monthlyBudgetInput, setMonthlyBudgetInput] = useState<string>(settings.monthlyBudget.toString());
  const [showClearModal, setShowClearModal] = useState(false);

  const handleSaveBudget = () => {
    const val = parseFloat(monthlyBudgetInput);
    if (isNaN(val) || val <= 0) {
      showToast('Please enter a valid budget limit', 'error');
      return;
    }
    updateSettings({ monthlyBudget: val });
  };

  const currencies = [
    { value: '₹', label: '₹ (INR - Indian Rupee)' },
    { value: '$', label: '$ (USD - US Dollar)' },
    { value: '€', label: '€ (EUR - Euro)' },
    { value: '£', label: '£ (GBP - British Pound)' },
    { value: '¥', label: '¥ (JPY - Japanese Yen)' },
  ];

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }} className="animate-fade-in">
      <div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
          Settings & Preferences
        </h2>
        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Manage your RunMoney theme, currency, data storage, and voice settings
        </p>
      </div>

      {/* Theme Settings Card */}
      <Card>
        <CardHeader>
          <CardTitle style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
            <span>Interface Theme</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
            <button
              onClick={() => setTheme('light')}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
                padding: '0.65rem',
                borderRadius: 'var(--radius-md)',
                border: theme === 'light' ? '2px solid var(--text-primary)' : '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                fontWeight: 600,
                fontSize: '0.875rem',
                cursor: 'pointer',
              }}
            >
              <Sun size={16} />
              <span>Light Mode</span>
            </button>

            <button
              onClick={() => setTheme('dark')}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
                padding: '0.65rem',
                borderRadius: 'var(--radius-md)',
                border: theme === 'dark' ? '2px solid var(--text-primary)' : '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                fontWeight: 600,
                fontSize: '0.875rem',
                cursor: 'pointer',
              }}
            >
              <Moon size={16} />
              <span>Dark Mode</span>
            </button>

            <button
              onClick={() => setTheme('system')}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
                padding: '0.65rem',
                borderRadius: 'var(--radius-md)',
                border: theme === 'system' ? '2px solid var(--text-primary)' : '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                fontWeight: 600,
                fontSize: '0.875rem',
                cursor: 'pointer',
              }}
            >
              <Monitor size={16} />
              <span>System</span>
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Currency & Budget Card */}
      <Card>
        <CardHeader>
          <CardTitle style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <DollarSign size={18} />
            <span>Currency & Budget Limit</span>
          </CardTitle>
        </CardHeader>
        <CardContent style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Select
            label="Preferred Currency Symbol"
            value={settings.currency}
            onChange={e => updateSettings({ currency: e.target.value })}
            options={currencies}
          />

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <Input
                label={`Monthly Expense Cap (${settings.currency})`}
                type="number"
                value={monthlyBudgetInput}
                onChange={e => setMonthlyBudgetInput(e.target.value)}
              />
            </div>
            <Button variant="primary" onClick={handleSaveBudget}>
              Save Limit
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Voice Assistant & Demo Data Controls */}
      <Card>
        <CardHeader>
          <CardTitle style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Volume2 size={18} />
            <span>Voice Assistant & Data Options</span>
          </CardTitle>
        </CardHeader>
        <CardContent style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Select
            label="Default Speech Recognition Language"
            value={settings.voiceLanguage}
            onChange={e => updateSettings({ voiceLanguage: e.target.value as any })}
            options={[
              { value: 'en-US', label: 'English (US / Global)' },
              { value: 'hi-IN', label: 'Hindi - हिन्दी (India)' },
              { value: 'mr-IN', label: 'Marathi - मराठी (India)' },
            ]}
          />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderTop: '1px solid var(--border-color)' }}>
            <div>
              <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', display: 'block' }}>
                Include Preloaded Demo Data
              </span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Shows sample transactions alongside your real user transactions
              </span>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.includeDemoData}
                onChange={e => updateSettings({ includeDemoData: e.target.checked })}
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
              />
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Backup, Reset & Data Management Card */}
      <Card>
        <CardHeader>
          <CardTitle style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Database size={18} />
            <span>Data Management & Backup</span>
          </CardTitle>
        </CardHeader>
        <CardContent style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Download size={14} />}
              onClick={() => ExportService.exportToCSV(expenses, settings.currency)}
            >
              Export CSV Backup
            </Button>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Download size={14} />}
              onClick={() => ExportService.exportToPDF(expenses, settings.currency)}
            >
              Export PDF Report
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RefreshCw size={14} />}
              onClick={resetDemoData}
            >
              Reset Sample Demo Data
            </Button>
          </div>

          <div style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
            <Button
              variant="danger"
              size="sm"
              leftIcon={<Trash2 size={14} />}
              onClick={() => setShowClearModal(true)}
            >
              Clear All User Data
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* App Version Info */}
      <div style={{ textAlign: 'center', padding: '1rem 0', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', marginBottom: '0.2rem' }}>
          <ShieldCheck size={14} color="var(--color-income)" />
          <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>RunMoney Daily Expense Tracker v1.0.0</span>
        </div>
        <span>Production Web Engine • Persistent Local Data Layer</span>
      </div>

      {/* Clear Data Confirmation Modal */}
      <Modal isOpen={showClearModal} onClose={() => setShowClearModal(false)} title="Confirm Data Reset">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
            Are you sure you want to permanently clear all your custom user-created expenses? This action cannot be undone.
          </p>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <Button variant="outline" onClick={() => setShowClearModal(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                clearUserData();
                setShowClearModal(false);
              }}
            >
              Permanently Clear
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
