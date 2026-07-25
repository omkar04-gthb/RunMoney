import React from 'react';
import { RunMoneyLogo } from '../common/RunMoneyLogo';
import { useExpenses, NavTab } from '../../context/ExpenseContext';
import { useTheme } from '../../context/ThemeContext';
import { LayoutDashboard, PieChart, History, Settings, Mic, Sun, Moon, Plus } from 'lucide-react';
import { Button } from '../ui/Button';

export const TopNavigation: React.FC = () => {
  const { activeTab, setActiveTab, setVoiceModalOpen, setActiveAddMode } = useExpenses();
  const { theme, toggleTheme } = useTheme();

  const navItems: Array<{ id: NavTab; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: 'Home', icon: <LayoutDashboard size={18} /> },
    { id: 'analytics', label: 'Analytics', icon: <PieChart size={18} /> },
    { id: 'history', label: 'History', icon: <History size={18} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={18} /> },
  ];

  const handleQuickAdd = () => {
    setActiveAddMode('manual');
    setActiveTab('add');
  };

  const handleVoiceAdd = () => {
    setVoiceModalOpen(true);
  };

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        backgroundColor: 'var(--bg-primary)',
        borderBottom: '1px solid var(--border-color)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0.85rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Brand Logo */}
        <div style={{ cursor: 'pointer' }} onClick={() => setActiveTab('home')}>
          <RunMoneyLogo size="md" />
        </div>

        {/* Desktop Nav Links */}
        <nav className="desktop-only-nav" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {navItems.map(item => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.5rem 0.85rem',
                  borderRadius: 'var(--radius-md)',
                  border: 'none',
                  backgroundColor: isActive ? 'var(--bg-card)' : 'transparent',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)',
                }}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            onClick={handleVoiceAdd}
            title="Speak Expense"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '38px',
              height: '38px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-card)',
              color: 'var(--color-income)',
              cursor: 'pointer',
            }}
          >
            <Mic size={18} />
          </button>

          <button
            onClick={toggleTheme}
            title="Toggle Light/Dark Theme"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '38px',
              height: '38px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-card)',
              color: 'var(--text-primary)',
              cursor: 'pointer',
            }}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <Button variant="primary" size="sm" leftIcon={<Plus size={16} />} onClick={handleQuickAdd}>
            Add Expense
          </Button>
        </div>
      </div>
    </header>
  );
};
