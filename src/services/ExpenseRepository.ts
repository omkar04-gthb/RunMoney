import { Expense, FilterOptions, ExpenseSummary, BudgetGoal } from '../types/expense';

const USER_EXPENSES_KEY = 'runmoney_user_expenses_v1';
const DEMO_EXPENSES_KEY = 'runmoney_demo_expenses_v1';
const SETTINGS_KEY = 'runmoney_settings_v1';

export interface AppSettings {
  currency: string; // e.g. '$', '₹', '€', '£'
  includeDemoData: boolean;
  monthlyBudget: number;
  voiceLanguage: 'en-US' | 'hi-IN' | 'mr-IN';
}

const DEFAULT_SETTINGS: AppSettings = {
  currency: '₹',
  includeDemoData: true,
  monthlyBudget: 25000,
  voiceLanguage: 'en-US',
};

// Initial realistic demo transactions
const SEED_DEMO_EXPENSES: Expense[] = [
  {
    id: 'demo-1',
    amount: 350,
    type: 'expense',
    category: 'Food & Dining',
    description: 'Starbucks Coffee & Snacks',
    date: new Date(Date.now() - 86400000 * 0.5).toISOString().split('T')[0],
    time: '09:30',
    paymentMethod: 'upi',
    source: 'voice',
    isDemo: true,
    createdAt: new Date(Date.now() - 86400000 * 0.5).toISOString()
  },
  {
    id: 'demo-2',
    amount: 500,
    type: 'expense',
    category: 'Transport',
    description: 'Petrol refuel at HP Station',
    date: new Date(Date.now() - 86400000 * 1).toISOString().split('T')[0],
    time: '18:15',
    paymentMethod: 'card',
    source: 'voice',
    isDemo: true,
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString()
  },
  {
    id: 'demo-3',
    amount: 1499,
    type: 'expense',
    category: 'Shopping',
    description: 'Zudio Apparel Grocery & Wear',
    date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
    time: '14:20',
    paymentMethod: 'card',
    source: 'receipt',
    receiptImage: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=500&q=80',
    isDemo: true,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'demo-4',
    amount: 2400,
    type: 'expense',
    category: 'Bills & Utilities',
    description: 'Electricity & Wifi Bill',
    date: new Date(Date.now() - 86400000 * 4).toISOString().split('T')[0],
    time: '11:00',
    paymentMethod: 'bank',
    source: 'manual',
    isDemo: true,
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString()
  },
  {
    id: 'demo-5',
    amount: 45000,
    type: 'income',
    category: 'Salary & Income',
    description: 'Monthly Salary Credit',
    date: new Date(Date.now() - 86400000 * 6).toISOString().split('T')[0],
    time: '10:00',
    paymentMethod: 'bank',
    source: 'manual',
    isDemo: true,
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString()
  },
  {
    id: 'demo-6',
    amount: 200,
    type: 'expense',
    category: 'Food & Dining',
    description: 'Tea & Evening Refreshments (चहा)',
    date: new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0],
    time: '17:45',
    paymentMethod: 'cash',
    source: 'voice',
    isDemo: true,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
  }
];

export class ExpenseRepository {
  private static instance: ExpenseRepository;

  private constructor() {
    this.ensureInitialized();
  }

  public static getInstance(): ExpenseRepository {
    if (!ExpenseRepository.instance) {
      ExpenseRepository.instance = new ExpenseRepository();
    }
    return ExpenseRepository.instance;
  }

  private ensureInitialized() {
    try {
      if (!localStorage.getItem(DEMO_EXPENSES_KEY)) {
        localStorage.setItem(DEMO_EXPENSES_KEY, JSON.stringify(SEED_DEMO_EXPENSES));
      }
      if (!localStorage.getItem(USER_EXPENSES_KEY)) {
        localStorage.setItem(USER_EXPENSES_KEY, JSON.stringify([]));
      }
      if (!localStorage.getItem(SETTINGS_KEY)) {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
      }
    } catch (err) {
      console.error('Failed initializing localStorage repository', err);
    }
  }

  public getSettings(): AppSettings {
    try {
      const data = localStorage.getItem(SETTINGS_KEY);
      return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
    } catch (e) {
      return DEFAULT_SETTINGS;
    }
  }

  public updateSettings(settings: Partial<AppSettings>): AppSettings {
    const current = this.getSettings();
    const updated = { ...current, ...settings };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
    return updated;
  }

  public getAllExpenses(includeDemo = true): Expense[] {
    try {
      const userData: Expense[] = JSON.parse(localStorage.getItem(USER_EXPENSES_KEY) || '[]');
      if (!includeDemo) {
        return userData;
      }
      const demoData: Expense[] = JSON.parse(localStorage.getItem(DEMO_EXPENSES_KEY) || '[]');
      return [...userData, ...demoData].sort((a, b) => new Date(b.date + 'T' + (b.time || '00:00')).getTime() - new Date(a.date + 'T' + (a.time || '00:00')).getTime());
    } catch (e) {
      return [];
    }
  }

  public addExpense(expenseData: Omit<Expense, 'id' | 'createdAt'>): Expense {
    const userExpenses = this.getAllExpenses(false);
    const newExpense: Expense = {
      ...expenseData,
      id: 'exp-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      isDemo: false,
      createdAt: new Date().toISOString()
    };
    const updated = [newExpense, ...userExpenses];
    localStorage.setItem(USER_EXPENSES_KEY, JSON.stringify(updated));
    return newExpense;
  }

  public updateExpense(id: string, updates: Partial<Expense>): Expense | null {
    const userExpenses = this.getAllExpenses(false);
    const index = userExpenses.findIndex(e => e.id === id);
    if (index === -1) return null;

    userExpenses[index] = { ...userExpenses[index], ...updates };
    localStorage.setItem(USER_EXPENSES_KEY, JSON.stringify(userExpenses));
    return userExpenses[index];
  }

  public deleteExpense(id: string): boolean {
    // Check user expenses first
    const userExpenses = this.getAllExpenses(false);
    const filteredUser = userExpenses.filter(e => e.id !== id);
    if (filteredUser.length !== userExpenses.length) {
      localStorage.setItem(USER_EXPENSES_KEY, JSON.stringify(filteredUser));
      return true;
    }

    // Check demo expenses
    try {
      const demoExpenses: Expense[] = JSON.parse(localStorage.getItem(DEMO_EXPENSES_KEY) || '[]');
      const filteredDemo = demoExpenses.filter(e => e.id !== id);
      if (filteredDemo.length !== demoExpenses.length) {
        localStorage.setItem(DEMO_EXPENSES_KEY, JSON.stringify(filteredDemo));
        return true;
      }
    } catch (e) {
      // ignore
    }
    return false;
  }

  public clearAllUserData(): void {
    localStorage.setItem(USER_EXPENSES_KEY, JSON.stringify([]));
  }

  public resetDemoData(): void {
    localStorage.setItem(DEMO_EXPENSES_KEY, JSON.stringify(SEED_DEMO_EXPENSES));
  }

  public filterExpenses(expenses: Expense[], filters: FilterOptions): Expense[] {
    return expenses.filter(item => {
      // Search text match
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        const matchDesc = item.description.toLowerCase().includes(query);
        const matchCat = item.category.toLowerCase().includes(query);
        const matchAmount = item.amount.toString().includes(query);
        if (!matchDesc && !matchCat && !matchAmount) return false;
      }

      // Type match
      if (filters.type !== 'all' && item.type !== filters.type) return false;

      // Category match
      if (filters.category && filters.category !== 'all' && item.category !== filters.category) return false;

      // Source match
      if (filters.source !== 'all' && item.source !== filters.source) return false;

      // Date range match
      if (filters.startDate && item.date < filters.startDate) return false;
      if (filters.endDate && item.date > filters.endDate) return false;

      return true;
    }).sort((a, b) => {
      if (filters.sortBy === 'date-desc') {
        return new Date(b.date + 'T' + (b.time || '00:00')).getTime() - new Date(a.date + 'T' + (a.time || '00:00')).getTime();
      }
      if (filters.sortBy === 'date-asc') {
        return new Date(a.date + 'T' + (a.time || '00:00')).getTime() - new Date(b.date + 'T' + (b.time || '00:00')).getTime();
      }
      if (filters.sortBy === 'amount-desc') {
        return b.amount - a.amount;
      }
      if (filters.sortBy === 'amount-asc') {
        return a.amount - b.amount;
      }
      return 0;
    });
  }

  public computeSummary(expenses: Expense[]): ExpenseSummary {
    let totalIncome = 0;
    let totalExpense = 0;
    const categoryTotals: Record<string, { amount: number; count: number }> = {};

    expenses.forEach(item => {
      if (item.type === 'income') {
        totalIncome += item.amount;
      } else {
        totalExpense += item.amount;
        if (!categoryTotals[item.category]) {
          categoryTotals[item.category] = { amount: 0, count: 0 };
        }
        categoryTotals[item.category].amount += item.amount;
        categoryTotals[item.category].count += 1;
      }
    });

    const categoryColors: Record<string, string> = {
      'Food & Dining': '#F59E0B',
      'Transport': '#3B82F6',
      'Shopping': '#EC4899',
      'Bills & Utilities': '#8B5CF6',
      'Entertainment': '#10B981',
      'Health & Fitness': '#EF4444',
      'Salary & Income': '#16A34A',
      'Investments': '#6366F1',
      'Miscellaneous': '#6B7280',
    };

    const categoryBreakdown = Object.entries(categoryTotals).map(([cat, data]) => ({
      category: cat,
      amount: data.amount,
      count: data.count,
      percentage: totalExpense > 0 ? Math.round((data.amount / totalExpense) * 100) : 0,
      color: categoryColors[cat] || '#6B7280'
    })).sort((a, b) => b.amount - a.amount);

    const totalBalance = totalIncome - totalExpense;
    const savingsRate = totalIncome > 0 ? Math.max(0, Math.round(((totalIncome - totalExpense) / totalIncome) * 100)) : 0;

    return {
      totalBalance,
      totalIncome,
      totalExpense,
      savingsRate,
      transactionCount: expenses.length,
      categoryBreakdown
    };
  }
}
