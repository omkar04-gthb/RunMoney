import React from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { ExpenseProvider, useExpenses } from './context/ExpenseContext';
import { TopNavigation } from './components/layout/TopNavigation';
import { BottomNavigation } from './components/layout/BottomNavigation';
import { VoiceCommandModal } from './components/voice/VoiceCommandModal';
import { ReceiptScannerModal } from './components/receipt/ReceiptScannerModal';
import { ToastContainer } from './components/ui/Toast';

import { Home } from './pages/Home';
import { Analytics } from './pages/Analytics';
import { AddExpense } from './pages/AddExpense';
import { HistoryPage } from './pages/History';
import { SettingsPage } from './pages/Settings';

import './styles/global.css';

const MainContent: React.FC = () => {
  const { activeTab } = useExpenses();

  const renderCurrentPage = () => {
    switch (activeTab) {
      case 'analytics':
        return <Analytics />;
      case 'add':
        return <AddExpense />;
      case 'history':
        return <HistoryPage />;
      case 'settings':
        return <SettingsPage />;
      case 'home':
      default:
        return <Home />;
    }
  };

  return (
    <main className="app-container">
      {renderCurrentPage()}
      <VoiceCommandModal />
      <ReceiptScannerModal />
    </main>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <ToastProvider>
        <ExpenseProvider>
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <TopNavigation />
            <MainContent />
            <BottomNavigation />
            <ToastContainer />
          </div>
        </ExpenseProvider>
      </ToastProvider>
    </ThemeProvider>
  );
};

export default App;
