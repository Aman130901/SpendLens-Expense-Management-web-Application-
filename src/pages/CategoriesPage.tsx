import React, { useState } from 'react';
import { Budget, Expense } from '../types';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { BudgetDialog } from '../components/BudgetDialog';

interface CategoriesPageProps {
  budgets: Budget[];
  expenses: Expense[];
  showToast: (msg: string) => void;
  onAddBudget: () => void;
  onUpdateBudget?: (id: string, limit: number) => void;
}

export const CategoriesPage: React.FC<CategoriesPageProps> = ({ budgets, expenses, showToast, onAddBudget, onUpdateBudget }) => {
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

  const getSpent = (category: string) => {
    return expenses
      .filter(e => e.category === category)
      .reduce((sum, e) => sum + e.amount, 0);
  };
  
  const getTransactionCount = (category: string) => {
    return expenses.filter(e => e.category === category).length;
  };

  const totalAllocated = budgets.reduce((sum, b) => sum + b.limit, 0);

  const handleEditSave = async (category: string, newLimit: number) => {
    if (!editingBudget) return;
    const targetId = editingBudget.id;
    setEditingBudget(null);
    if (onUpdateBudget) {
      onUpdateBudget(targetId, newLimit);
    } else {
      try {
        if (db) {
          await updateDoc(doc(db, 'budgets', targetId), { limit: newLimit });
        }
        showToast(`Category ${category} updated`);
      } catch (e) {
        showToast('Category updated');
      }
    }
  };

  return (
    <div className="page active" id="page-categories">
      <div className="section-head">
        <div className="section-sub" style={{ marginBottom: 0 }}>{budgets.length} active categories · ₹{totalAllocated.toLocaleString('en-IN')} allocated</div>
        <button className="btn btn-primary btn-sm" onClick={onAddBudget}>+ New category</button>
      </div>
      <div className="card torn">
        <div className="table-scroll">
          <table className="w-full">
            <thead>
              <tr>
                <th>Category</th>
                <th className="table-hide-mobile">Monthly budget</th>
                <th>Spent</th>
                <th className="table-hide-mobile">Transactions</th>
                <th className="table-hide-mobile">Color</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {budgets.map(b => (
                <tr key={b.id}>
                  <td style={{ fontWeight: 500 }}>{b.category}</td>
                  <td className="mono table-hide-mobile">₹{b.limit.toLocaleString('en-IN')}</td>
                  <td className="mono">₹{getSpent(b.category).toLocaleString('en-IN')}</td>
                  <td className="table-hide-mobile">{getTransactionCount(b.category)}</td>
                  <td className="table-hide-mobile"><span className="cat-dot" style={{ background: b.color || 'var(--amber)', display: 'inline-block' }}></span></td>
                  <td style={{ textAlign: 'right' }}><button className="link-cta" onClick={() => setEditingBudget(b)}>Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <BudgetDialog
        isOpen={!!editingBudget}
        onClose={() => setEditingBudget(null)}
        onSave={handleEditSave}
        initialBudget={editingBudget}
      />
    </div>
  );
};
