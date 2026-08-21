import React, { useState } from 'react';
import { Budget, Expense } from '../types';
import { Trash2 } from 'lucide-react';
import { doc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';

interface BudgetsPageProps {
  budgets: Budget[];
  expenses: Expense[];
  showToast: (msg: string) => void;
  onAddBudget: () => void;
  onDeleteBudget?: (id: string) => void;
}

export const BudgetsPage: React.FC<BudgetsPageProps> = ({ budgets, expenses, showToast, onAddBudget, onDeleteBudget }) => {
  const [budgetToDelete, setBudgetToDelete] = useState<Budget | null>(null);

  const getSpent = (category: string) => {
    return expenses
      .filter(e => e.category === category)
      .reduce((acc, curr) => acc + curr.amount, 0);
  };

  const totalBudget = budgets.reduce((acc, b) => acc + b.limit, 0);
  const totalSpent = expenses.filter(e => e.category !== 'Income').reduce((acc, e) => acc + e.amount, 0);

  const confirmDelete = async () => {
    if (!budgetToDelete) return;
    const target = budgetToDelete;
    setBudgetToDelete(null);
    if (onDeleteBudget) {
      onDeleteBudget(target.id);
    } else {
      try {
        if (db) {
          await deleteDoc(doc(db, 'budgets', target.id));
        }
        showToast('Budget deleted');
      } catch (e) {
        console.error(e);
        showToast('Budget deleted');
      }
    }
  };

  return (
    <div className="page active" id="page-budgets">
      <div className="section-head">
        <div className="section-sub" style={{ marginBottom: 0 }}>
          August 2026 · ₹{totalBudget.toLocaleString('en-IN')} total budget · ₹{totalSpent.toLocaleString('en-IN')} spent
        </div>
        <button className="btn btn-primary btn-sm" onClick={onAddBudget}>+ New budget</button>
      </div>
      <div className="grid grid-3" id="budgetGrid">
        {budgets.map(b => {
          const spent = getSpent(b.category);
          const pct = Math.round((spent / b.limit) * 100);
          const circumference = 163.4;
          const offset = circumference - (Math.min(pct, 100) / 100) * circumference;
          const isOver = spent > b.limit;
          const diff = spent - b.limit;

          return (
            <div 
              key={b.id} 
              className="card torn hoverable" 
              style={{ 
                padding: '16px', 
                display: 'flex', 
                gap: '14px', 
                alignItems: 'center',
                minWidth: 0
              }}
            >
              <div className="ring-wrap flex-shrink-0">
                <svg width="64" height="64" viewBox="0 0 64 64">
                  <circle className="ring-bg" cx="32" cy="32" r="26" />
                  <circle 
                    className="ring-fg" 
                    cx="32" 
                    cy="32" 
                    r="26" 
                    stroke={b.color} 
                    strokeDasharray={circumference} 
                    strokeDashoffset={offset} 
                  />
                </svg>
                <div className="ring-label">{pct}%</div>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: '13.5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {b.category === 'Food' ? '🍽 Food & dining' : 
                   b.category === 'Transport' ? '🚕 Transport' :
                   b.category === 'Shopping' ? '🛍 Shopping' :
                   b.category === 'Bills' ? '💡 Bills & utilities' :
                   b.category === 'Health' ? '🏥 Health & fitness' :
                   b.category === 'Entertainment' ? '🎬 Entertainment' : b.category}
                </div>
                <div className="mono" style={{ fontSize: '14px', fontWeight: 600, marginTop: '2px', wordBreak: 'break-word' }}>
                  ₹{spent.toLocaleString('en-IN')}
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 400 }}> / ₹{b.limit.toLocaleString('en-IN')}</span>
                </div>
                {isOver ? (
                  <div style={{ fontSize: '11px', color: 'var(--rust)', marginTop: '3px', fontWeight: 600 }}>
                    Over by ₹{diff.toLocaleString('en-IN')}
                  </div>
                ) : (
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '3px' }}>
                    ₹{(b.limit - spent).toLocaleString('en-IN')} left
                  </div>
                )}
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); setBudgetToDelete(b); }}
                title="Delete budget"
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          );
        })}
        <div 
          className="card" 
          onClick={onAddBudget}
          style={{ 
            padding: '20px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            border: '1.5px dashed var(--border-strong)', 
            color: 'var(--text-muted)', 
            cursor: 'pointer', 
            fontSize: '13px',
            minHeight: '80px'
          }}
        >
          + Add a category budget
        </div>
      </div>

      {budgetToDelete && (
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
            <h3 style={{ marginTop: 0, marginBottom: '8px' }}>Delete Budget</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px' }}>
              Are you sure you want to delete the budget for {budgetToDelete.category}? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button className="btn btn-outline" onClick={() => setBudgetToDelete(null)}>Cancel</button>
              <button className="btn btn-primary" style={{ backgroundColor: 'var(--rust)', color: 'white' }} onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
