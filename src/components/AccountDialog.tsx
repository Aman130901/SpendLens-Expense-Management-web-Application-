import React, { useState, useEffect } from 'react';
import { X, Building2 } from 'lucide-react';
import { AccountItem } from '../types';

interface AccountDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (account: Omit<AccountItem, 'id' | 'userId'>) => void;
  initialData?: AccountItem | null;
}

export const AccountDialog: React.FC<AccountDialogProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState<'Savings' | 'Credit card' | 'Cash' | 'Wallet'>('Savings');
  const [balance, setBalance] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [colorTheme, setColorTheme] = useState('ink');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '');
      setType(initialData.type || 'Savings');
      setBalance(initialData.balance !== undefined ? String(initialData.balance) : '');
      setAccountNumber(initialData.accountNumber || '');
      setDueDate(initialData.dueDate || '');
      setColorTheme(initialData.colorTheme || 'ink');
    } else {
      setName('');
      setType('Savings');
      setBalance('');
      setAccountNumber('');
      setDueDate('');
      setColorTheme('ink');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !balance) return;

    onSave({
      name,
      type,
      balance: parseFloat(balance),
      accountNumber: accountNumber ? accountNumber.replace(/\D/g, '').slice(-4) : undefined,
      dueDate: dueDate || undefined,
      colorTheme
    });

    setName('');
    setBalance('');
    setAccountNumber('');
    setDueDate('');
    setType('Savings');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="card torn w-full max-w-md p-6 bg-[var(--bg-2)] border border-[var(--border)] shadow-xl relative animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[var(--amber-deep)]" />
            <h3 className="serif text-lg font-semibold">{initialData ? 'Edit Account' : 'Link Bank Account or Wallet'}</h3>
          </div>
          <button onClick={onClose} className="icon-btn" aria-label="Close dialog">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="field">
            <label className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">Institution / Account Name *</label>
            <input 
              required
              type="text" 
              value={name} 
              onChange={e => setName(e.target.value)} 
              placeholder="e.g. Axis Bank, SBI, Paytm Wallet"
              className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] text-sm"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="field">
              <label className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">Account Type *</label>
              <select 
                value={type} 
                onChange={e => setType(e.target.value as any)}
                className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] text-sm"
              >
                <option value="Savings">Savings</option>
                <option value="Credit card">Credit card</option>
                <option value="Cash">Cash wallet</option>
                <option value="Wallet">Digital wallet</option>
              </select>
            </div>
            <div className="field">
              <label className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">Balance / Due (₹) *</label>
              <input 
                required
                type="number" 
                step="0.01"
                value={balance} 
                onChange={e => setBalance(e.target.value)} 
                placeholder="0.00"
                className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] text-sm"
              />
              <span className="text-[10px] text-[var(--text-muted)] mt-0.5 block">Use negative for credit card dues</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="field">
              <label className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">Account Number (Last 4)</label>
              <input 
                type="text" 
                maxLength={4}
                value={accountNumber} 
                onChange={e => setAccountNumber(e.target.value)} 
                placeholder="e.g. 4021"
                className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] text-sm"
              />
            </div>
            {type === 'Credit card' && (
              <div className="field">
                <label className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">Due Date</label>
                <input 
                  type="text" 
                  value={dueDate} 
                  onChange={e => setDueDate(e.target.value)} 
                  placeholder="e.g. Sep 3"
                  className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] text-sm"
                />
              </div>
            )}
          </div>

          <div className="field">
            <label className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">Card Theme</label>
            <div className="flex gap-2 mt-1">
              {[
                { id: 'ink', label: 'Dark Ink', bg: '#14161C' },
                { id: 'slate', label: 'Slate', bg: '#3A4152' },
                { id: 'amber', label: 'Amber', bg: '#D4A24C' },
                { id: 'teal', label: 'Teal', bg: '#4F8776' },
              ].map(theme => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setColorTheme(theme.id)}
                  className={`w-8 h-8 rounded-full border-2 transition-transform ${colorTheme === theme.id ? 'scale-110 border-[var(--amber-deep)] shadow-md' : 'border-transparent'}`}
                  style={{ backgroundColor: theme.bg }}
                  title={theme.label}
                />
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border)]">
            <button 
              type="button" 
              onClick={onClose}
              className="px-4 py-2 rounded border border-[var(--border)] text-sm font-medium hover:bg-[var(--bg)] transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="btn btn-amber px-4 py-2 rounded text-sm font-medium"
            >
              {initialData ? 'Save Changes' : 'Link Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
