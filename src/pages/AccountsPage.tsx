import React from 'react';
import { Plus, Trash2, Pencil, ShieldCheck, CreditCard, Wallet, Landmark } from 'lucide-react';
import { AccountItem } from '../types';

interface AccountsPageProps {
  accounts: AccountItem[];
  onOpenLinkAccount: () => void;
  onEditAccount?: (account: AccountItem) => void;
  onDeleteAccount: (id: string) => void;
  showToast: (msg: string) => void;
}

export const AccountsPage: React.FC<AccountsPageProps> = ({ accounts, onOpenLinkAccount, onEditAccount, onDeleteAccount, showToast }) => {
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="page active" id="page-accounts">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="serif text-2xl font-bold">Linked Accounts & Wallets</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">Manage your connected bank accounts, credit cards, and digital wallets.</p>
        </div>
        <button className="btn btn-primary btn-sm flex items-center gap-2" onClick={onOpenLinkAccount}>
          <Plus className="w-4 h-4" /> Link account
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {accounts.map(acc => {
          let bgStyle: React.CSSProperties = {};
          let textColor = 'var(--text)';
          let mutedColor = 'var(--text-muted)';
          let isDark = false;

          if (acc.colorTheme === 'ink') {
            bgStyle = { background: '#14161C', color: '#F7F6F3', border: 'none' };
            textColor = '#F7F6F3';
            mutedColor = 'rgba(247, 246, 243, 0.7)';
            isDark = true;
          } else if (acc.colorTheme === 'slate') {
            bgStyle = { background: 'linear-gradient(135deg,#3A4152,#1B2029)', color: '#F7F6F3', border: 'none' };
            textColor = '#F7F6F3';
            mutedColor = 'rgba(247, 246, 243, 0.7)';
            isDark = true;
          } else {
            bgStyle = { padding: '20px' };
          }

          return (
            <div key={acc.id} className="card torn hoverable relative group flex flex-col justify-between" style={{ padding: '22px', ...bgStyle }}>
              <div>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    {acc.type === 'Savings' && <Landmark className="w-4 h-4 opacity-80" />}
                    {acc.type === 'Credit card' && <CreditCard className="w-4 h-4 opacity-80" />}
                    {acc.type === 'Cash' && <Wallet className="w-4 h-4 opacity-80" />}
                    {acc.type === 'Wallet' && <Wallet className="w-4 h-4 opacity-80" />}
                    <span style={{ fontSize: '11px', letterSpacing: '.08em', textTransform: 'uppercase', color: mutedColor, fontFamily: 'JetBrains Mono, monospace' }}>
                      {acc.name} · {acc.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    {onEditAccount && (
                      <button 
                        onClick={() => onEditAccount(acc)}
                        className="p-1.5 rounded hover:bg-black/20 transition-colors"
                        style={{ color: isDark ? '#fff' : 'var(--text)' }}
                        title="Edit account"
                        aria-label="Edit account"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button 
                      onClick={() => {
                        onDeleteAccount(acc.id);
                        showToast(`Removed account ${acc.name}`);
                      }}
                      className="p-1.5 rounded hover:bg-black/20 transition-colors"
                      style={{ color: isDark ? '#fff' : 'var(--rust)' }}
                      title="Remove account"
                      aria-label="Remove account"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="serif" style={{ fontSize: '26px', marginTop: '16px', color: textColor }}>
                  {acc.balance < 0 ? `− ${formatCurrency(Math.abs(acc.balance))}` : formatCurrency(acc.balance)}
                </div>
              </div>

              <div className="flex justify-between items-center mt-6 pt-4 border-t" style={{ borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'var(--border)' }}>
                <div style={{ fontSize: '12px', color: mutedColor, fontFamily: 'JetBrains Mono, monospace' }}>
                  {acc.accountNumber ? `•• •• •• ${acc.accountNumber}` : 'Manual Account'}
                  {acc.dueDate && ` · Due ${acc.dueDate}`}
                </div>
                <div className="flex items-center gap-1" style={{ fontSize: '11px', color: mutedColor }}>
                  <ShieldCheck className="w-3.5 h-3.5 text-[var(--teal)]" /> Secure
                </div>
              </div>
            </div>
          );
        })}

        {accounts.length === 0 && (
          <div className="col-span-full py-12 text-center text-[var(--text-muted)]">
            <p>No linked accounts found. Click "+ Link account" to add your first bank or wallet.</p>
          </div>
        )}
      </div>
    </div>
  );
};
