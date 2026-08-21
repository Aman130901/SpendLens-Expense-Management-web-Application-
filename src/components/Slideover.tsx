import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { CategoryType, Expense, AccountItem } from '../types';
import { formatAccountName } from '../data';

interface SlideoverProps {
  isOpen: boolean;
  onClose: () => void;
  onAddExpense: (expense: Omit<Expense, 'id' | 'userId'>) => void;
  accounts?: AccountItem[];
}

const CATEGORIES: CategoryType[] = ['Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment'];

export const Slideover: React.FC<SlideoverProps> = ({ isOpen, onClose, onAddExpense, accounts = [] }) => {
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [merchant, setMerchant] = useState('');
  const [category, setCategory] = useState<CategoryType>('Food');
  const [account, setAccount] = useState('HDFC •• 4021');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (accounts.length > 0) {
      const defaultAcc = formatAccountName(accounts[0]);
      if (!accounts.some(a => formatAccountName(a) === account)) {
        setAccount(defaultAcc);
      }
    }
  }, [accounts]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !merchant) return;
    onAddExpense({
      merchant,
      category,
      amount: parseFloat(amount),
      date,
      account,
      paymentMethod: 'UPI',
      status: 'Cleared',
      note
    });
    setAmount('');
    setMerchant('');
    setNote('');
    onClose();
  };

  const accountOptions = accounts.length > 0 
    ? accounts.map(a => formatAccountName(a))
    : ['HDFC •• 4021', 'ICICI •• 7783', 'Cash'];

  // Make sure current selected account is also in options if custom
  const allOptions = Array.from(new Set([account, ...accountOptions]));

  return (
    <>
      <div 
        className={`overlay ${isOpen ? 'show' : ''}`} 
        onClick={onClose} 
        aria-hidden="true" 
      />
      <div className={`slideover ${isOpen ? 'show' : ''}`} role="dialog" aria-modal="true">
        <div className="slideover-head">
          <div>
            <div style={{ fontWeight: 600, fontSize: '15px' }}>Quick add expense</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Fill in the details below</div>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close form">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
          <div className="slideover-body">
            <div className="field">
              <label>Amount (₹) *</label>
              <input 
                required 
                type="number" 
                step="0.01" 
                value={amount} 
                onChange={e => setAmount(e.target.value)} 
                placeholder="0.00" 
                autoFocus
              />
            </div>
            <div className="field">
              <label>Merchant / Payee *</label>
              <input 
                required 
                value={merchant} 
                onChange={e => setMerchant(e.target.value)} 
                placeholder="e.g. Swiggy, Uber" 
              />
            </div>
            <div className="field">
              <label>Date *</label>
              <input 
                required 
                type="date" 
                value={date} 
                onChange={e => setDate(e.target.value)} 
              />
            </div>
            <div className="field">
              <label>Category *</label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {CATEGORIES.map(cat => (
                  <span 
                    key={cat} 
                    className={`chip ${category === cat ? 'selected' : ''}`}
                    onClick={() => setCategory(cat)}
                  >
                    {cat}
                  </span>
                ))}
              </div>
            </div>
            <div className="field">
              <label>Account</label>
              <select value={account} onChange={e => setAccount(e.target.value)}>
                {allOptions.map(opt => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Note</label>
              <input 
                value={note} 
                onChange={e => setNote(e.target.value)} 
                placeholder="Optional note" 
              />
            </div>
          </div>

          <div className="slideover-foot">
            <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-amber" style={{ flex: 1 }}>
              Save expense
            </button>
          </div>
        </form>
      </div>
    </>
  );
};
