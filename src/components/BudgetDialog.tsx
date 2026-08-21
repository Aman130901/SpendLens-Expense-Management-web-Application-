import React, { useState, useEffect } from 'react';
import { Budget } from '../types';

interface BudgetDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (category: string, limit: number) => void;
  initialBudget?: Budget | null;
}

export const BudgetDialog: React.FC<BudgetDialogProps> = ({ isOpen, onClose, onSave, initialBudget }) => {
  const [category, setCategory] = useState('');
  const [limit, setLimit] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (initialBudget) {
        setCategory(initialBudget.category);
        setLimit(initialBudget.limit.toString());
      } else {
        setCategory('');
        setLimit('');
      }
    }
  }, [isOpen, initialBudget]);

  if (!isOpen) return null;

  const handleSubmit = (e?: React.FormEvent | React.MouseEvent) => {
    if (e) e.preventDefault();
    const limitNum = parseInt(limit, 10);
    if (!category || isNaN(limitNum) || limitNum <= 0) return;
    onSave(category, limitNum);
    onClose();
  };

  return (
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
        <h3 style={{ marginTop: 0, marginBottom: '16px' }}>
          {initialBudget ? 'Edit Budget' : 'New Budget'}
        </h3>
        <div>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-muted)' }}>Category Name</label>
            <input 
              type="text" 
              className="input" 
              value={category} 
              onChange={e => setCategory(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleSubmit(); }}
              disabled={!!initialBudget}
              placeholder="e.g. Groceries"
              autoFocus
            />
          </div>
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-muted)' }}>Monthly Limit (₹)</label>
            <input 
              type="number" 
              className="input" 
              value={limit} 
              onChange={e => setLimit(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleSubmit(); }}
              placeholder="e.g. 5000"
              min="1"
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="button" className="btn btn-primary" onClick={handleSubmit}>Save</button>
          </div>
        </div>
      </div>
    </div>
  );
};
