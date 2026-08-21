import React, { useState } from 'react';
import { Search, Trash2, Pencil } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { Expense, PageType, CategoryType, AccountItem } from '../types';
import { CATEGORY_COLORS, formatAccountName } from '../data';

interface ExpensesPageProps {
  expenses: Expense[];
  onNavigate: (page: PageType) => void;
  onOpenQuickAdd: () => void;
  showToast: (msg: string) => void;
  onUpdateExpense?: (id: string, updatedData: Partial<Expense>) => void;
  onDeleteExpense?: (id: string) => void;
  accounts?: AccountItem[];
}

export const ExpensesPage: React.FC<ExpensesPageProps> = ({ expenses, onNavigate, onOpenQuickAdd, showToast, onUpdateExpense, onDeleteExpense, accounts = [] }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [dateRange, setDateRange] = useState<string>('all');
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null);
  const [expenseToEdit, setExpenseToEdit] = useState<Expense | null>(null);

  // Edit form states
  const [editMerchant, setEditMerchant] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editCategory, setEditCategory] = useState<CategoryType>('Food');
  const [editDate, setEditDate] = useState('');
  const [editAccount, setEditAccount] = useState('');
  const [editStatus, setEditStatus] = useState<'Cleared' | 'Pending' | 'Overdue'>('Cleared');
  const [editNote, setEditNote] = useState('');

  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const toggleSelectAll = () => {
    if (selectedIds.length === filtered.length && filtered.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map(e => e.id));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleBatchDelete = () => {
    if (selectedIds.length === 0) return;
    if (onDeleteExpense) {
      selectedIds.forEach(id => onDeleteExpense(id));
    }
    showToast(`Deleted ${selectedIds.length} expense${selectedIds.length > 1 ? 's' : ''}`);
    setSelectedIds([]);
  };

  const handleOpenEdit = (e: Expense) => {
    setExpenseToEdit(e);
    setEditMerchant(e.merchant);
    setEditAmount(e.amount.toString());
    setEditCategory(e.category);
    setEditDate(e.date);
    setEditAccount(e.account);
    setEditStatus(e.status);
    setEditNote(e.note || '');
  };

  const handleSaveEdit = () => {
    if (!expenseToEdit) return;
    const amt = parseFloat(editAmount);
    if (!editMerchant.trim() || isNaN(amt) || amt <= 0) {
      showToast('Please enter a valid merchant and amount');
      return;
    }

    const targetId = expenseToEdit.id;
    const updatedData = {
      merchant: editMerchant.trim(),
      amount: amt,
      category: editCategory,
      date: editDate || new Date().toISOString().split('T')[0],
      account: editAccount.trim() || 'HDFC •• 4021',
      status: editStatus,
      note: editNote.trim()
    };

    setExpenseToEdit(null);
    if (onUpdateExpense) {
      onUpdateExpense(targetId, updatedData);
    } else {
      showToast('Expense updated successfully');
    }
  };

  const filtered = expenses.filter(e => {
    const matchesQuery = e.merchant.toLowerCase().includes(searchQuery.toLowerCase()) || (e.note && e.note.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = !selectedCategory || e.category === selectedCategory;
    
    let matchesDate = true;
    const expenseDate = new Date(e.date);
    const today = new Date();
    
    if (dateRange === '30days') {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(today.getDate() - 30);
      matchesDate = expenseDate >= thirtyDaysAgo;
    } else if (dateRange === 'thismonth') {
      matchesDate = expenseDate.getMonth() === today.getMonth() && expenseDate.getFullYear() === today.getFullYear();
    } else if (dateRange === '90days') {
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(today.getDate() - 90);
      matchesDate = expenseDate >= ninetyDaysAgo;
    }

    return matchesQuery && matchesCategory && matchesDate;
  });

  const handleExport = () => {
    showToast('Downloading PDF...');
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Expenses Report', 14, 20);
    
    doc.setFontSize(11);
    let y = 35;
    
    doc.text('Date', 14, y);
    doc.text('Merchant', 45, y);
    doc.text('Category', 120, y);
    doc.text('Amount', 160, y);
    
    y += 3;
    doc.setLineWidth(0.5);
    doc.line(14, y, 195, y);
    y += 10;
    
    filtered.forEach(exp => {
      doc.text(exp.date, 14, y);
      doc.text(exp.merchant.substring(0, 35), 45, y);
      doc.text(exp.category, 120, y);
      
      const amtStr = exp.category === 'Income' ? `+ INR ${exp.amount.toLocaleString('en-IN')}` : `- INR ${exp.amount.toLocaleString('en-IN')}`;
      doc.text(amtStr, 160, y);
      
      y += 10;
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
    });
    
    doc.save('expenses_report.pdf');
  };

  const confirmDelete = () => {
    if (!expenseToDelete) return;
    const target = expenseToDelete;
    setExpenseToDelete(null);
    if (onDeleteExpense) {
      onDeleteExpense(target.id);
    } else {
      showToast('Expense deleted');
    }
  };


  return (
    <div className="page active" id="page-expenses">
      <div className="filter-bar">
        <div className="search-wrap">
          <Search />
          <input 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search transactions…" 
          />
        </div>
        <select 
          value={selectedCategory} 
          onChange={e => setSelectedCategory(e.target.value)}
          className="flex-1 min-w-[140px]"
        >
          <option value="">All categories</option>
          <option value="Food">Food</option>
          <option value="Transport">Transport</option>
          <option value="Shopping">Shopping</option>
          <option value="Bills">Bills</option>
          <option value="Health">Health</option>
          <option value="Entertainment">Entertainment</option>
          <option value="Income">Income</option>
        </select>
        <select 
          className="flex-1 min-w-[140px]"
          value={dateRange}
          onChange={e => setDateRange(e.target.value)}
        >
          <option value="all">All time</option>
          <option value="30days">Last 30 days</option>
          <option value="thismonth">This month</option>
          <option value="90days">Last 90 days</option>
        </select>
        
        <div className="filter-bar-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span id="resultCount" style={{ fontSize: '12px', color: 'var(--text-muted)', whiteSpace: 'nowrap', marginRight: 'auto' }}>
            {filtered.length} item{filtered.length === 1 ? '' : 's'}
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            {selectedIds.length > 0 ? (
              <>
                <button 
                  className="btn btn-outline btn-sm" 
                  style={{ color: 'var(--rust)', borderColor: 'rgba(193,80,46,0.3)' }}
                  onClick={handleBatchDelete}
                >
                  Delete selected ({selectedIds.length})
                </button>
                <button 
                  className="btn btn-outline btn-sm" 
                  onClick={() => setSelectedIds([])}
                >
                  Deselect
                </button>
              </>
            ) : (
              <>
                <button className="btn btn-outline btn-sm" onClick={handleExport}>Export</button>
                <button className="btn btn-primary btn-sm" onClick={onOpenQuickAdd}>+ Add</button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="card torn">
        <div className="table-scroll">
          <table className="w-full">
            <thead>
              <tr>
                <th style={{ width: '36px' }}>
                  <input 
                    type="checkbox" 
                    checked={filtered.length > 0 && selectedIds.length === filtered.length}
                    onChange={toggleSelectAll}
                    style={{ width: '16px', height: '16px', cursor: 'pointer' }} 
                    title="Select all"
                  />
                </th>
                <th>Merchant</th>
                <th>Category</th>
                <th className="table-hide-mobile">Date</th>
                <th className="table-hide-mobile">Account</th>
                <th className="table-hide-mobile">Status</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
                <th style={{ textAlign: 'right', paddingRight: '16px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(e => {
                const isInc = e.category === 'Income';
                const c = CATEGORY_COLORS[e.category] || CATEGORY_COLORS.Food;
                const isSelected = selectedIds.includes(e.id);
                return (
                  <tr key={e.id} data-cat={e.category} data-name={e.merchant} style={{ backgroundColor: isSelected ? 'rgba(212, 162, 76, 0.08)' : undefined }}>
                    <td>
                      <input 
                        type="checkbox" 
                        checked={isSelected}
                        onChange={() => toggleSelectRow(e.id)}
                        style={{ width: '16px', height: '16px', cursor: 'pointer' }} 
                      />
                    </td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{e.merchant}</div>
                      {e.note && <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block' }}>{e.note}</span>}
                    </td>
                    <td>
                      <span className="cat-pill" style={{ background: c.bg, color: c.fg }}>
                        <span className="cat-dot" style={{ background: c.dot }}></span>
                        {e.category}
                      </span>
                    </td>
                    <td className="table-hide-mobile">{e.date}</td>
                    <td className="table-hide-mobile">{e.account}</td>
                    <td className="table-hide-mobile">
                      <span className={`badge ${e.status === 'Cleared' ? 'badge-ok' : e.status === 'Pending' ? 'badge-warn' : 'badge-over'}`}>
                        {e.status}
                      </span>
                    </td>
                    <td className={`amt ${isInc ? 'pos' : 'neg'}`} style={{ textAlign: 'right' }}>
                      {isInc ? '+' : '−'} ₹{e.amount.toLocaleString('en-IN')}
                    </td>
                    <td style={{ textAlign: 'right', paddingRight: '12px' }}>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end', alignItems: 'center' }}>
                        <button 
                          onClick={() => handleOpenEdit(e)}
                          title="Edit expense"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '4px 8px', minHeight: '28px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                        >
                          <Pencil size={13} /> Edit
                        </button>
                        <button 
                          onClick={() => setExpenseToDelete(e)}
                          title="Delete expense"
                          className="btn btn-outline btn-sm"
                          style={{ padding: '4px 8px', minHeight: '28px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '3px', color: 'var(--rust)', borderColor: 'rgba(193, 80, 46, 0.3)' }}
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="empty">
            <Search className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <div className="empty-title">No matching transactions</div>
            <div>Try a different search term or clear filters.</div>
          </div>
        )}
      </div>

      {expenseToDelete && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="card" style={{ padding: '24px', width: '90%', maxWidth: '400px', backgroundColor: 'var(--bg)' }}>
            <h3 style={{ marginTop: 0, marginBottom: '8px' }}>Delete Expense</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px' }}>
              Are you sure you want to delete this expense to {expenseToDelete.merchant}? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button className="btn btn-outline" onClick={() => setExpenseToDelete(null)}>Cancel</button>
              <button className="btn btn-primary" style={{ backgroundColor: 'var(--rust)', color: 'white' }} onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {expenseToEdit && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          overflowY: 'auto',
          padding: '16px'
        }}>
          <div className="card" style={{ padding: '24px', width: '90%', maxWidth: '450px', backgroundColor: 'var(--bg)', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ marginTop: 0, marginBottom: '16px' }}>Edit Expense</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: 'var(--text-muted)' }}>Merchant</label>
                <input 
                  type="text" 
                  className="input" 
                  value={editMerchant} 
                  onChange={e => setEditMerchant(e.target.value)} 
                  placeholder="Merchant name" 
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: 'var(--text-muted)' }}>Amount (₹)</label>
                <input 
                  type="number" 
                  className="input" 
                  value={editAmount} 
                  onChange={e => setEditAmount(e.target.value)} 
                  placeholder="Amount" 
                  min="1" 
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: 'var(--text-muted)' }}>Category</label>
                <select 
                  className="input" 
                  value={editCategory} 
                  onChange={e => setEditCategory(e.target.value as CategoryType)}
                >
                  <option value="Food">Food</option>
                  <option value="Transport">Transport</option>
                  <option value="Shopping">Shopping</option>
                  <option value="Bills">Bills</option>
                  <option value="Health">Health</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Income">Income</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: 'var(--text-muted)' }}>Date</label>
                <input 
                  type="date" 
                  className="input" 
                  value={editDate} 
                  onChange={e => setEditDate(e.target.value)} 
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: 'var(--text-muted)' }}>Account</label>
                <select 
                  className="input" 
                  value={editAccount} 
                  onChange={e => setEditAccount(e.target.value)}
                >
                  {Array.from(new Set([
                    editAccount,
                    ...(accounts.length > 0 ? accounts.map(a => formatAccountName(a)) : ['HDFC •• 4021', 'ICICI •• 7783', 'Cash'])
                  ])).filter(Boolean).map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: 'var(--text-muted)' }}>Status</label>
                <select 
                  className="input" 
                  value={editStatus} 
                  onChange={e => setEditStatus(e.target.value as 'Cleared' | 'Pending' | 'Overdue')}
                >
                  <option value="Cleared">Cleared</option>
                  <option value="Pending">Pending</option>
                  <option value="Overdue">Overdue</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', color: 'var(--text-muted)' }}>Note (Optional)</label>
                <input 
                  type="text" 
                  className="input" 
                  value={editNote} 
                  onChange={e => setEditNote(e.target.value)} 
                  placeholder="Add a note" 
                />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
              <button className="btn btn-outline" onClick={() => setExpenseToEdit(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSaveEdit}>Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
