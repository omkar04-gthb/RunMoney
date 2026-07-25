import React from 'react';
import { useExpenses, NavTab } from '../../context/ExpenseContext';
import { LayoutDashboard, PieChart, Plus, History, Settings } from 'lucide-react';

export const BottomNavigation: React.FC = () => {
  const { activeTab, setActiveTab, setActiveAddMode } = useExpenses();

  const handleTabClick = (tab: NavTab) => {
    if (tab === 'add') {
      setActiveAddMode('manual');
    }
    setActiveTab(tab);
  };

  return (
    <nav
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        backgroundColor: 'var(--bg-card)',
        borderTop: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        padding: '0.4rem 0.5rem',
        boxShadow: 'var(--shadow-lg)',
      }}
      className="mobile-bottom-nav"
    >
      {/* Home */}
      <button
        onClick={() => handleTabClick('home')}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.2rem',
          border: 'none',
          background: 'none',
          color: activeTab === 'home' ? 'var(--text-primary)' : 'var(--text-secondary)',
          fontSize: '0.725rem',
          fontWeight: activeTab === 'home' ? 600 : 500,
          cursor: 'pointer',
          padding: '0.3rem',
        }}
      >
        <LayoutDashboard size={20} />
        <span>Home</span>
      </button>

      {/* Analytics */}
      <button
        onClick={() => handleTabClick('analytics')}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.2rem',
          border: 'none',
          background: 'none',
          color: activeTab === 'analytics' ? 'var(--text-primary)' : 'var(--text-secondary)',
          fontSize: '0.725rem',
          fontWeight: activeTab === 'analytics' ? 600 : 500,
          cursor: 'pointer',
          padding: '0.3rem',
        }}
      >
        <PieChart size={20} />
        <span>Analytics</span>
      </button>

      {/* Center FAB for Add Expense */}
      <button
        onClick={() => handleTabClick('add')}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '46px',
          height: '46px',
          borderRadius: 'var(--radius-full)',
          backgroundColor: 'var(--btn-primary-bg)',
          color: 'var(--btn-primary-text)',
          border: 'none',
          marginTop: '-18px',
          boxShadow: 'var(--shadow-md)',
          cursor: 'pointer',
        }}
        title="Add Expense"
      >
        <Plus size={24} />
      </button>

      {/* History */}
      <button
        onClick={() => handleTabClick('history')}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.2rem',
          border: 'none',
          background: 'none',
          color: activeTab === 'history' ? 'var(--text-primary)' : 'var(--text-secondary)',
          fontSize: '0.725rem',
          fontWeight: activeTab === 'history' ? 600 : 500,
          cursor: 'pointer',
          padding: '0.3rem',
        }}
      >
        <History size={20} />
        <span>History</span>
      </button>

      {/* Settings */}
      <button
        onClick={() => handleTabClick('settings')}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.2rem',
          border: 'none',
          background: 'none',
          color: activeTab === 'settings' ? 'var(--text-primary)' : 'var(--text-secondary)',
          fontSize: '0.725rem',
          fontWeight: activeTab === 'settings' ? 600 : 500,
          cursor: 'pointer',
          padding: '0.3rem',
        }}
      >
        <Settings size={20} />
        <span>Settings</span>
      </button>
    </nav>
  );
};
