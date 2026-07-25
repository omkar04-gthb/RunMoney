export type ExpenseSource = 'voice' | 'receipt' | 'manual';
export type TransactionType = 'expense' | 'income';
export type PaymentMethod = 'cash' | 'card' | 'upi' | 'bank' | 'other';

export interface Expense {
  id: string;
  amount: number;
  type: TransactionType;
  category: string;
  description: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  paymentMethod: PaymentMethod;
  source: ExpenseSource;
  receiptImage?: string; // base64 or data URL
  isDemo?: boolean;
  createdAt: string; // ISO string
}

export type ExpenseCategory = 
  | 'Food & Dining'
  | 'Transport'
  | 'Shopping'
  | 'Bills & Utilities'
  | 'Entertainment'
  | 'Health & Fitness'
  | 'Salary & Income'
  | 'Investments'
  | 'Miscellaneous';

export interface CategoryInfo {
  name: ExpenseCategory;
  iconName: string;
  color: string;
  type: TransactionType;
}

export interface BudgetGoal {
  monthlyLimit: number;
  categoryLimits: Record<string, number>;
}

export interface FilterOptions {
  searchQuery: string;
  category: string;
  type: 'all' | 'expense' | 'income';
  source: 'all' | ExpenseSource;
  startDate: string;
  endDate: string;
  sortBy: 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';
}

export interface ExpenseSummary {
  totalBalance: number;
  totalIncome: number;
  totalExpense: number;
  savingsRate: number;
  transactionCount: number;
  categoryBreakdown: Array<{
    category: string;
    amount: number;
    percentage: number;
    count: number;
    color: string;
  }>;
}

export interface VoiceParseResult {
  amount: number | null;
  category: string;
  description: string;
  type: TransactionType;
  date: string;
  confidence: number;
  rawTranscript: string;
  isComplete: boolean;
  missingFields: string[];
}
