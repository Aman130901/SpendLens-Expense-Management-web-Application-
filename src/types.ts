export type CategoryType = 'Food' | 'Transport' | 'Shopping' | 'Bills' | 'Health' | 'Entertainment' | 'Income' | string;

export interface Expense {
  id: string;
  userId: string;
  merchant: string;
  category: CategoryType;
  amount: number;
  date: string; // YYYY-MM-DD
  account: string;
  paymentMethod: string;
  status: 'Cleared' | 'Pending' | 'Overdue';
  note?: string;
  receiptUrl?: string;
}

export interface Budget {
  id: string;
  userId: string;
  category: CategoryType;
  limit: number;
  color: string;
}

export interface AccountItem {
  id: string;
  userId: string;
  name: string;
  type: 'Savings' | 'Credit card' | 'Cash' | 'Wallet';
  balance: number;
  accountNumber?: string;
  dueDate?: string;
  colorTheme?: string;
}

export interface ReceiptItem {
  id: string;
  userId: string;
  fileName: string;
  merchant: string;
  amount: number;
  date: string;
  status: 'Matched' | 'Needs review';
  fileUrl?: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'alert' | 'warning' | 'success' | 'info';
  timestamp: string;
  read: boolean;
}

export type PageType = 
  | 'dashboard' 
  | 'expenses' 
  | 'addexpense' 
  | 'budgets' 
  | 'reports' 
  | 'categories' 
  | 'receipts' 
  | 'accounts' 
  | 'notifications' 
  | 'settings' 
  | 'login';
