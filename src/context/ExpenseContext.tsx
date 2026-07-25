import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { Expense, FilterOptions, ExpenseSummary, TransactionType, PaymentMethod, ExpenseSource } from '../types/expense';
import { ExpenseRepository, AppSettings } from '../services/ExpenseRepository';
import { useToast } from './ToastContext';

export type NavTab = 'home' | 'analytics' | 'add' | 'history' | 'settings';

interface ExpenseContextType {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  expenses: Expense[];
  filteredExpenses: Expense[];
  summary: ExpenseSummary;
  settings: AppSettings;
  filters: FilterOptions;
  setFilters: React.Dispatch<React.SetStateAction<FilterOptions>>;
  addExpense: (data: Omit<Expense, 'id' | 'createdAt'>) => Expense;
  updateExpense: (id: string, updates: Partial<Expense>) => boolean;
  deleteExpense: (id: string) => boolean;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  clearUserData: () => void;
  resetDemoData: () => void;
  voiceModalOpen: boolean;
  setVoiceModalOpen: (open: boolean) => void;
  receiptModalOpen: boolean;
  setReceiptModalOpen: (open: boolean) => void;
  activeAddMode: 'manual' | 'voice' | 'receipt';
  setActiveAddMode: (mode: 'manual' | 'voice' | 'receipt') => void;
  editingExpense: Expense | null;
  setEditingExpense: (expense: Expense | null) => void;
}

const DEFAULT_FILTERS: FilterOptions = {
  searchQuery: '',
  category: 'all',
  type: 'all',
  source: 'all',
  startDate: '',
  endDate: '',
  sortBy: 'date-desc'
};

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

export const ExpenseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const repo = useMemo(() => ExpenseRepository.getInstance(), []);
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [settings, setSettings] = useState<AppSettings>(() => repo.getSettings());
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filters, setFilters] = useState<FilterOptions>(DEFAULT_FILTERS);
  
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [activeAddMode, setActiveAddMode] = useState<'manual' | 'voice' | 'receipt'>('manual');
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  // Refresh expenses from repository
  const refreshExpenses = useCallback(() => {
    const list = repo.getAllExpenses(settings.includeDemoData);
    setExpenses(list);
  }, [repo, settings.includeDemoData]);

  useEffect(() => {
    refreshExpenses();
  }, [refreshExpenses]);

  // Dynamic live filtered list
  const filteredExpenses = useMemo(() => {
    return repo.filterExpenses(expenses, filters);
  }, [repo, expenses, filters]);

  // Dynamic live summary calculations
  const summary = useMemo(() => {
    return repo.computeSummary(expenses);
  }, [repo, expenses]);

  const addExpense = useCallback((data: Omit<Expense, 'id' | 'createdAt'>): Expense => {
    const newExp = repo.addExpense(data);
    refreshExpenses();
    showToast(`Added ${data.type === 'income' ? 'income' : 'expense'}: ${settings.currency}${data.amount.toFixed(2)}`, 'success');
    return newExp;
  }, [repo, refreshExpenses, showToast, settings.currency]);

  const updateExpense = useCallback((id: string, updates: Partial<Expense>): boolean => {
    const updated = repo.updateExpense(id, updates);
    if (updated) {
      refreshExpenses();
      showToast('Transaction updated successfully', 'success');
      return true;
    }
    showToast('Cannot edit demo transaction. Add a new transaction instead.', 'warning');
    return false;
  }, [repo, refreshExpenses, showToast]);

  const deleteExpense = useCallback((id: string): boolean => {
    const deleted = repo.deleteExpense(id);
    if (deleted) {
      refreshExpenses();
      showToast('Transaction deleted', 'info');
      return true;
    }
    showToast('Failed to delete transaction', 'error');
    return false;
  }, [repo, refreshExpenses, showToast]);

  const updateSettings = useCallback((newSettings: Partial<AppSettings>) => {
    const updated = repo.updateSettings(newSettings);
    setSettings(updated);
    showToast('Settings saved', 'success');
  }, [repo, showToast]);

  const clearUserData = useCallback(() => {
    repo.clearAllUserData();
    refreshExpenses();
    showToast('All user data cleared', 'info');
  }, [repo, refreshExpenses, showToast]);

  const resetDemoData = useCallback(() => {
    repo.resetDemoData();
    refreshExpenses();
    showToast('Demo data reset', 'info');
  }, [repo, refreshExpenses, showToast]);

  return (
    <ExpenseContext.Provider
      value={{
        activeTab,
        setActiveTab,
        expenses,
        filteredExpenses,
        summary,
        settings,
        filters,
        setFilters,
        addExpense,
        updateExpense,
        deleteExpense,
        updateSettings,
        clearUserData,
        resetDemoData,
        voiceModalOpen,
        setVoiceModalOpen,
        receiptModalOpen,
        setReceiptModalOpen,
        activeAddMode,
        setActiveAddMode,
        editingExpense,
        setEditingExpense
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
};

export const useExpenses = () => {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error('useExpenses must be used within an ExpenseProvider');
  }
  return context;
};
