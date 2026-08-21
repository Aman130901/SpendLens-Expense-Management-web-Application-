import { Expense, Budget, AccountItem, ReceiptItem, NotificationItem } from './types';

export const INITIAL_EXPENSES: Expense[] = [
  { id: '1', userId: 'default', merchant: 'Blue Tokai Coffee', category: 'Food', amount: 340, date: '2026-08-20', account: 'HDFC •• 4021', paymentMethod: 'UPI', status: 'Cleared', note: 'Cold brew & croissant' },
  { id: '2', userId: 'default', merchant: 'Uber', category: 'Transport', amount: 212, date: '2026-08-20', account: 'ICICI •• 7783', paymentMethod: 'Credit card', status: 'Cleared', note: 'Ride to office' },
  { id: '3', userId: 'default', merchant: 'Freelance payout — Kavita D.', category: 'Income', amount: 18000, date: '2026-08-19', account: 'HDFC •• 4021', paymentMethod: 'Bank Transfer', status: 'Cleared', note: 'Design consultation' },
  { id: '4', userId: 'default', merchant: 'Amazon', category: 'Shopping', amount: 2499, date: '2026-08-18', account: 'HDFC •• 4021', paymentMethod: 'Debit card', status: 'Pending', note: 'Ergonomic office chair' },
  { id: '5', userId: 'default', merchant: 'Airtel Postpaid', category: 'Bills', amount: 599, date: '2026-08-17', account: 'ICICI •• 7783', paymentMethod: 'Autopay', status: 'Cleared', note: 'Monthly fiber + mobile' },
  { id: '6', userId: 'default', merchant: 'Zomato', category: 'Food', amount: 610, date: '2026-08-16', account: 'HDFC •• 4021', paymentMethod: 'UPI', status: 'Cleared', note: 'Dinner order' },
  { id: '7', userId: 'default', merchant: 'Gym membership', category: 'Health', amount: 1800, date: '2026-08-15', account: 'ICICI •• 7783', paymentMethod: 'Credit card', status: 'Overdue', note: 'Monthly fitness pass' },
];

export const INITIAL_BUDGETS: Budget[] = [
  { id: 'b1', userId: 'default', category: 'Food', limit: 6000, color: '#D4A24C' },
  { id: 'b2', userId: 'default', category: 'Transport', limit: 4000, color: '#4F8776' },
  { id: 'b3', userId: 'default', category: 'Shopping', limit: 5000, color: '#C1502E' },
  { id: 'b4', userId: 'default', category: 'Bills', limit: 5000, color: '#767F91' },
  { id: 'b5', userId: 'default', category: 'Health', limit: 2500, color: '#8AA6A0' },
  { id: 'b6', userId: 'default', category: 'Entertainment', limit: 2000, color: '#9A7AB8' },
];

export const INITIAL_ACCOUNTS: AccountItem[] = [
  { id: 'acc1', userId: 'default', name: 'HDFC Bank', type: 'Savings', balance: 184320, accountNumber: '4021', colorTheme: 'ink' },
  { id: 'acc2', userId: 'default', name: 'ICICI Bank', type: 'Credit card', balance: -22140, accountNumber: '7783', dueDate: 'Sep 3', colorTheme: 'slate' },
  { id: 'acc3', userId: 'default', name: 'Cash Wallet', type: 'Cash', balance: 3650, colorTheme: 'amber' },
];

export const INITIAL_RECEIPTS: ReceiptItem[] = [
  { id: 'rec1', userId: 'default', fileName: 'receipt.jpg', merchant: 'Blue Tokai Coffee', amount: 340, date: 'Aug 20', status: 'Matched' },
  { id: 'rec2', userId: 'default', fileName: 'scan_0142.pdf', merchant: 'Amazon — office chair', amount: 2499, date: 'Aug 18', status: 'Needs review' },
  { id: 'rec3', userId: 'default', fileName: 'img_2291.png', merchant: 'Airtel Postpaid', amount: 599, date: 'Aug 17', status: 'Matched' },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  { id: 'n1', userId: 'default', title: 'Shopping budget exceeded', message: "You've spent ₹610 over your ₹5,000 shopping budget this month.", type: 'warning', timestamp: '2 hours ago', read: false },
  { id: 'n2', userId: 'default', title: 'Gym membership payment due', message: '₹1,800 is due tomorrow on your ICICI card ending 7783.', type: 'alert', timestamp: '6 hours ago', read: false },
  { id: 'n3', userId: 'default', title: 'Receipt matched automatically', message: 'Your Blue Tokai Coffee receipt was matched to a ₹340 transaction.', type: 'success', timestamp: 'Yesterday', read: true },
  { id: 'n4', userId: 'default', title: 'Your July report is ready', message: 'You saved 18% of your income last month — your best rate this year.', type: 'info', timestamp: '3 days ago', read: true },
];

export const formatAccountName = (acc: AccountItem): string => {
  if (acc.accountNumber) {
    const cleanName = acc.name.replace(/\s*Bank$/i, '').trim();
    return `${cleanName} •• ${acc.accountNumber}`;
  }
  return acc.name;
};

export const CATEGORY_COLORS: Record<string, { bg: string; fg: string; dot: string }> = {
  Food: { bg: 'rgba(212,162,76,.14)', fg: 'var(--amber-deep)', dot: 'var(--amber)' },
  Transport: { bg: 'rgba(79,135,118,.14)', fg: 'var(--teal)', dot: 'var(--teal)' },
  Shopping: { bg: 'rgba(193,80,46,.12)', fg: 'var(--rust)', dot: 'var(--rust)' },
  Bills: { bg: 'rgba(20,22,28,.08)', fg: 'var(--text)', dot: 'var(--text)' },
  Health: { bg: 'rgba(107,144,128,.14)', fg: 'var(--teal)', dot: 'var(--teal)' },
  Entertainment: { bg: 'rgba(154,122,184,.14)', fg: 'var(--purple)', dot: 'var(--purple)' },
  Income: { bg: 'rgba(79,135,118,.14)', fg: 'var(--teal)', dot: 'var(--teal)' },
};
