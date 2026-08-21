import React, { useState, useEffect, useRef } from 'react';
import { CategoryType, Expense, PageType, AccountItem, Budget } from '../types';
import { formatAccountName } from '../data';
import { Upload, X, FileText, CheckCircle2, AlertTriangle, AlertOctagon, ArrowRight } from 'lucide-react';

interface AddExpensePageProps {
  onAddExpense: (expense: Omit<Expense, 'id' | 'userId'>) => void;
  onNavigate: (page: PageType) => void;
  showToast: (msg: string) => void;
  accounts?: AccountItem[];
  onUploadReceipt?: (file: File) => void;
  budgets?: Budget[];
  expenses?: Expense[];
}

const CATEGORIES: CategoryType[] = ['Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment'];

export const AddExpensePage: React.FC<AddExpensePageProps> = ({ 
  onAddExpense, 
  onNavigate, 
  showToast, 
  accounts = [], 
  onUploadReceipt,
  budgets = [],
  expenses = []
}) => {
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [merchant, setMerchant] = useState('');
  const [category, setCategory] = useState<CategoryType>('Food');
  const [account, setAccount] = useState('HDFC •• 4021');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [note, setNote] = useState('');
  const [attachedReceipt, setAttachedReceipt] = useState<{ name: string; previewUrl?: string; file?: File } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [budgetWarningModal, setBudgetWarningModal] = useState<{
    isOpen: boolean;
    severity: 'warning' | 'exceeded';
    currentSpent: number;
    newExpenseAmount: number;
    projectedSpent: number;
    limit: number;
    percentage: number;
    addAnother: boolean;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (accounts.length > 0) {
      const defaultAcc = formatAccountName(accounts[0]);
      if (!accounts.some(a => formatAccountName(a) === account)) {
        setAccount(defaultAcc);
      }
    }
  }, [accounts]);

  // Compute budget threshold for current category & amount
  const targetBudget = budgets.find(b => b.category.toLowerCase() === category.toLowerCase());
  
  // Calculate current month's expenses for this category
  const expenseDate = date ? new Date(date) : new Date();
  const currentMonthCategoryExpenses = expenses.filter(e => {
    if (e.category.toLowerCase() !== category.toLowerCase()) return false;
    const d = new Date(e.date);
    return d.getMonth() === expenseDate.getMonth() && d.getFullYear() === expenseDate.getFullYear();
  });

  const currentCategorySpent = currentMonthCategoryExpenses.reduce((sum, e) => sum + e.amount, 0);
  const parsedAmount = parseFloat(amount) || 0;
  const projectedTotalSpent = currentCategorySpent + parsedAmount;

  let budgetThresholdStatus: {
    severity: 'ok' | 'warning' | 'exceeded';
    currentSpent: number;
    projectedSpent: number;
    limit: number;
    percentage: number;
    difference: number;
  } | null = null;

  if (targetBudget && targetBudget.limit > 0 && parsedAmount > 0) {
    const percentage = Math.round((projectedTotalSpent / targetBudget.limit) * 100);
    if (percentage >= 100) {
      budgetThresholdStatus = {
        severity: 'exceeded',
        currentSpent: currentCategorySpent,
        projectedSpent: projectedTotalSpent,
        limit: targetBudget.limit,
        percentage,
        difference: projectedTotalSpent - targetBudget.limit
      };
    } else if (percentage >= 80) {
      budgetThresholdStatus = {
        severity: 'warning',
        currentSpent: currentCategorySpent,
        projectedSpent: projectedTotalSpent,
        limit: targetBudget.limit,
        percentage,
        difference: targetBudget.limit - projectedTotalSpent
      };
    }
  }

  const handleFileProcess = (file: File) => {
    if (!file) return;
    if (onUploadReceipt) {
      onUploadReceipt(file);
    }
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setAttachedReceipt({
          name: file.name,
          previewUrl: e.target?.result as string,
          file
        });
      };
      reader.readAsDataURL(file);
    } else {
      setAttachedReceipt({
        name: file.name,
        file
      });
    }
    showToast(`Receipt attached: ${file.name}`);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const executeSave = (addAnother: boolean) => {
    onAddExpense({
      merchant,
      category,
      amount: parseFloat(amount),
      date,
      account,
      paymentMethod,
      status: 'Cleared',
      note: attachedReceipt ? `${note ? note + ' · ' : ''}[Receipt: ${attachedReceipt.name}]` : note
    });

    if (budgetThresholdStatus?.severity === 'exceeded') {
      showToast(`⚠️ Expense saved · Exceeded ${category} budget limit by ₹${budgetThresholdStatus.difference.toLocaleString('en-IN')}`);
    } else if (budgetThresholdStatus?.severity === 'warning') {
      showToast(`⚠️ Expense saved · ${category} reached ${budgetThresholdStatus.percentage}% of monthly budget`);
    } else {
      showToast(`Expense saved · ₹${amount} · ${merchant}`);
    }

    if (addAnother) {
      setAmount('');
      setMerchant('');
      setNote('');
      setAttachedReceipt(null);
    } else {
      onNavigate('expenses');
    }
  };

  const handleSubmit = (e: React.FormEvent, addAnother = false) => {
    e.preventDefault();
    if (!amount || !merchant) {
      showToast('Fill in the required fields');
      return;
    }

    // Check if budget threshold is triggered (80% or 100%)
    if (budgetThresholdStatus && (budgetThresholdStatus.severity === 'warning' || budgetThresholdStatus.severity === 'exceeded')) {
      setBudgetWarningModal({
        isOpen: true,
        severity: budgetThresholdStatus.severity,
        currentSpent: budgetThresholdStatus.currentSpent,
        newExpenseAmount: parsedAmount,
        projectedSpent: budgetThresholdStatus.projectedSpent,
        limit: budgetThresholdStatus.limit,
        percentage: budgetThresholdStatus.percentage,
        addAnother
      });
      return;
    }

    executeSave(addAnother);
  };

  const fillMerchant = (mName: string, cat: CategoryType, avgAmt: string) => {
    setMerchant(mName);
    setCategory(cat);
    setAmount(avgAmt);
    showToast(`Filled ${mName}`);
  };

  const accountOptions = accounts.length > 0 
    ? accounts.map(a => formatAccountName(a))
    : ['HDFC •• 4021', 'ICICI •• 7783', 'Cash'];

  const allOptions = Array.from(new Set([account, ...accountOptions]));

  return (
    <div className="page active" id="page-addexpense">
      <div className="grid grid-2">
        <div className="card torn" style={{ padding: '26px' }}>
          <div className="section-title">Log an expense</div>
          <div className="section-sub">Fields marked with * are required</div>
          
          <form onSubmit={e => handleSubmit(e, false)}>
            <div className="field-row">
              <div className="field">
                <label>Amount *</label>
                <input 
                  required 
                  type="number" 
                  step="0.01" 
                  value={amount} 
                  onChange={e => setAmount(e.target.value)} 
                  placeholder="₹ 0.00" 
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
            </div>

            {/* Real-time Budget Threshold Warning Banner */}
            {budgetThresholdStatus && (
              <div 
                id="budget-threshold-banner"
                style={{ 
                  margin: '4px 0 16px', 
                  padding: '12px 14px', 
                  borderRadius: '6px',
                  backgroundColor: budgetThresholdStatus.severity === 'exceeded' ? 'rgba(193, 80, 46, 0.08)' : 'rgba(212, 162, 76, 0.1)',
                  border: `1px solid ${budgetThresholdStatus.severity === 'exceeded' ? 'rgba(193, 80, 46, 0.35)' : 'rgba(212, 162, 76, 0.4)'}`,
                  color: budgetThresholdStatus.severity === 'exceeded' ? 'var(--rust)' : 'var(--amber-deep)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, fontSize: '13px', marginBottom: '4px' }}>
                  {budgetThresholdStatus.severity === 'exceeded' ? (
                    <>
                      <AlertOctagon className="w-4 h-4 text-[var(--rust)] flex-shrink-0" />
                      <span>🚨 Budget Exceeded ({budgetThresholdStatus.percentage}%)</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 text-[var(--amber-deep)] flex-shrink-0" />
                      <span>⚠️ Budget Threshold Alert ({budgetThresholdStatus.percentage}%)</span>
                    </>
                  )}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-inv)', opacity: 0.9, lineHeight: 1.4 }}>
                  {budgetThresholdStatus.severity === 'exceeded' ? (
                    <>This expense pushes your <strong>{category}</strong> spending to <strong>₹{budgetThresholdStatus.projectedSpent.toLocaleString('en-IN')}</strong>, exceeding your ₹{budgetThresholdStatus.limit.toLocaleString('en-IN')} budget by ₹{budgetThresholdStatus.difference.toLocaleString('en-IN')}.</>
                  ) : (
                    <>This expense will bring your <strong>{category}</strong> spending to <strong>₹{budgetThresholdStatus.projectedSpent.toLocaleString('en-IN')}</strong> (exceeds the 80% threshold of your ₹{budgetThresholdStatus.limit.toLocaleString('en-IN')} budget).</>
                  )}
                </div>
                
                {/* Visual Progress Bar */}
                <div style={{ marginTop: '8px', background: 'rgba(0,0,0,0.08)', borderRadius: '999px', height: '6px', overflow: 'hidden' }}>
                  <div 
                    style={{ 
                      width: `${Math.min(100, budgetThresholdStatus.percentage)}%`, 
                      height: '100%', 
                      background: budgetThresholdStatus.severity === 'exceeded' ? 'var(--rust)' : 'var(--amber-deep)',
                      borderRadius: '999px',
                      transition: 'width 0.3s ease'
                    }}
                  />
                </div>
              </div>
            )}

            <div className="field">
              <label>Merchant / payee *</label>
              <input 
                required 
                value={merchant} 
                onChange={e => setMerchant(e.target.value)} 
                placeholder="e.g. Blue Tokai Coffee" 
              />
            </div>
            <div className="field">
              <label>Category *</label>
              <div className="chip-group" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {CATEGORIES.map(cat => {
                  const icons: Record<string, string> = { Food: '☕', Transport: '🚕', Shopping: '🛍', Bills: '💡', Health: '🏥', Entertainment: '🎬' };
                  return (
                    <span 
                      key={cat} 
                      className={`chip ${category === cat ? 'selected' : ''}`}
                      onClick={() => setCategory(cat)}
                    >
                      {icons[cat]} {cat}
                    </span>
                  );
                })}
              </div>
            </div>
            <div className="field-row">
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
                <label>Payment method</label>
                <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                  <option>UPI</option>
                  <option>Debit card</option>
                  <option>Credit card</option>
                  <option>Cash</option>
                </select>
              </div>
            </div>
            <div className="field">
              <label>Note</label>
              <textarea 
                rows={2} 
                value={note} 
                onChange={e => setNote(e.target.value)} 
                placeholder="Optional note…" 
              />
            </div>
            <div className="field">
              <label>Attach receipt</label>
              <input 
                type="file" 
                ref={fileInputRef} 
                style={{ display: 'none' }} 
                accept="image/*,.pdf" 
                onChange={e => {
                  if (e.target.files && e.target.files.length > 0) {
                    handleFileProcess(e.target.files[0]);
                  }
                }}
              />
              {attachedReceipt ? (
                <div style={{ border: '1px solid var(--border-strong)', borderRadius: '6px', padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-2)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {attachedReceipt.previewUrl ? (
                      <img src={attachedReceipt.previewUrl} alt="Receipt preview" style={{ width: '42px', height: '42px', objectFit: 'cover', borderRadius: '4px' }} />
                    ) : (
                      <FileText className="w-6 h-6 text-[var(--amber-deep)]" />
                    )}
                    <div>
                      <div style={{ fontSize: '12.5px', fontWeight: 600 }}>{attachedReceipt.name}</div>
                      <div style={{ fontSize: '11px', color: 'var(--teal)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <CheckCircle2 className="w-3 h-3" /> Ready to attach
                      </div>
                    </div>
                  </div>
                  <button 
                    type="button" 
                    onClick={() => setAttachedReceipt(null)}
                    className="p-1 rounded hover:bg-black/10 text-[var(--rust)]"
                    title="Remove attached receipt"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div 
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  style={{ 
                    border: isDragging ? '1.5px dashed var(--amber-deep)' : '1.5px dashed var(--border-strong)', 
                    borderRadius: '6px', 
                    padding: '20px', 
                    textAlign: 'center', 
                    color: 'var(--text-muted)', 
                    fontSize: '12.5px', 
                    cursor: 'pointer',
                    background: isDragging ? 'rgba(212, 162, 76, 0.05)' : 'transparent',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <Upload className="w-5 h-5 mx-auto mb-1.5 opacity-60 text-[var(--amber-deep)]" />
                  <div>Drop a photo or PDF here, or click to upload</div>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
              <button type="submit" className="btn btn-amber">Save expense</button>
              <button type="button" className="btn btn-outline" onClick={e => handleSubmit(e, true)}>Save & add another</button>
            </div>
          </form>
        </div>
        <div>
          <div className="card torn" style={{ padding: '20px', marginBottom: '18px' }}>
            <div className="section-title">Current monthly budget status</div>
            {targetBudget ? (
              <div style={{ marginTop: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                  <span>{category} budget</span>
                  <span className="mono" style={{ fontWeight: 600 }}>₹{currentCategorySpent.toLocaleString('en-IN')} / ₹{targetBudget.limit.toLocaleString('en-IN')}</span>
                </div>
                <div className="budget-bar" style={{ height: '8px', marginBottom: '6px' }}>
                  <div 
                    className="budget-fill" 
                    style={{ 
                      width: `${Math.min(100, Math.round((currentCategorySpent / targetBudget.limit) * 100))}%`,
                      background: (currentCategorySpent / targetBudget.limit) >= 1 ? 'var(--rust)' : (currentCategorySpent / targetBudget.limit) >= 0.8 ? 'var(--amber-deep)' : 'var(--teal)'
                    }} 
                  />
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Remaining budget before this expense: <strong>₹{Math.max(0, targetBudget.limit - currentCategorySpent).toLocaleString('en-IN')}</strong>
                </div>
              </div>
            ) : (
              <div style={{ marginTop: '8px', fontSize: '12.5px', color: 'var(--text-muted)' }}>
                No budget limit configured for {category}.
              </div>
            )}
          </div>

          <div className="card torn" style={{ padding: '20px' }}>
            <div className="section-title">Quick fill frequent merchants</div>
            <div className="section-sub" style={{ marginBottom: '12px' }}>Click to auto-populate the form</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
              <div 
                className="hoverable" 
                style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', borderRadius: '4px', cursor: 'pointer', border: '1px solid var(--border)' }}
                onClick={() => fillMerchant('Blue Tokai Coffee', 'Food', '340')}
              >
                <span>☕ Blue Tokai Coffee</span>
                <span className="mono" style={{ color: 'var(--amber-deep)', fontWeight: 600 }}>₹340</span>
              </div>
              <div 
                className="hoverable" 
                style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', borderRadius: '4px', cursor: 'pointer', border: '1px solid var(--border)' }}
                onClick={() => fillMerchant('Zomato', 'Food', '520')}
              >
                <span>🍕 Zomato</span>
                <span className="mono" style={{ color: 'var(--amber-deep)', fontWeight: 600 }}>₹520</span>
              </div>
              <div 
                className="hoverable" 
                style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', borderRadius: '4px', cursor: 'pointer', border: '1px solid var(--border)' }}
                onClick={() => fillMerchant('Uber India', 'Transport', '280')}
              >
                <span>🚕 Uber India</span>
                <span className="mono" style={{ color: 'var(--amber-deep)', fontWeight: 600 }}>₹280</span>
              </div>
              <div 
                className="hoverable" 
                style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 10px', borderRadius: '4px', cursor: 'pointer', border: '1px solid var(--border)' }}
                onClick={() => fillMerchant('Electricity Bill', 'Bills', '2450')}
              >
                <span>💡 Electricity Bill</span>
                <span className="mono" style={{ color: 'var(--amber-deep)', fontWeight: 600 }}>₹2,450</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Browser-Based Warning Confirmation Modal */}
      {budgetWarningModal && budgetWarningModal.isOpen && (
        <div 
          id="budget-warning-modal"
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(10, 12, 16, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1100,
            padding: '16px'
          }}
          onClick={() => setBudgetWarningModal(null)}
        >
          <div 
            className="card"
            style={{
              maxWidth: '460px',
              width: '100%',
              padding: '24px',
              backgroundColor: 'var(--bg)',
              border: `1.5px solid ${budgetWarningModal.severity === 'exceeded' ? 'var(--rust)' : 'var(--amber-deep)'}`,
              boxShadow: '0 20px 40px rgba(0,0,0,0.35)',
              borderRadius: '8px'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', marginBottom: '16px' }}>
              <div 
                style={{ 
                  padding: '10px', 
                  borderRadius: '8px', 
                  backgroundColor: budgetWarningModal.severity === 'exceeded' ? 'rgba(193, 80, 46, 0.12)' : 'rgba(212, 162, 76, 0.14)',
                  color: budgetWarningModal.severity === 'exceeded' ? 'var(--rust)' : 'var(--amber-deep)',
                  flexShrink: 0 
                }}
              >
                {budgetWarningModal.severity === 'exceeded' ? (
                  <AlertOctagon className="w-6 h-6" />
                ) : (
                  <AlertTriangle className="w-6 h-6" />
                )}
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 600 }}>
                  {budgetWarningModal.severity === 'exceeded' ? 'Budget Limit Exceeded' : 'Budget Warning Threshold Met'}
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--text-muted)' }}>
                  {budgetWarningModal.severity === 'exceeded'
                    ? `Adding this expense will exceed your monthly ${category} budget.`
                    : `Adding this expense will reach ${budgetWarningModal.percentage}% of your ${category} budget (exceeding the 80% threshold).`}
                </p>
              </div>
            </div>

            {/* Financial Overview Breakdown */}
            <div style={{ backgroundColor: 'var(--bg-2)', borderRadius: '6px', padding: '14px', marginBottom: '20px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: 'var(--text-muted)' }}>
                <span>Monthly {category} Budget:</span>
                <span className="mono" style={{ fontWeight: 600, color: 'var(--text)' }}>₹{budgetWarningModal.limit.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: 'var(--text-muted)' }}>
                <span>Current Spending:</span>
                <span className="mono">₹{budgetWarningModal.currentSpent.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: 'var(--text-muted)' }}>
                <span>This New Expense:</span>
                <span className="mono" style={{ fontWeight: 600, color: budgetWarningModal.severity === 'exceeded' ? 'var(--rust)' : 'var(--amber-deep)' }}>
                  + ₹{budgetWarningModal.newExpenseAmount.toLocaleString('en-IN')}
                </span>
              </div>
              
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 600 }}>Projected New Total:</span>
                <span className="mono" style={{ fontWeight: 700, fontSize: '14px', color: budgetWarningModal.severity === 'exceeded' ? 'var(--rust)' : 'var(--amber-deep)' }}>
                  ₹{budgetWarningModal.projectedSpent.toLocaleString('en-IN')} ({budgetWarningModal.percentage}%)
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button 
                type="button" 
                className="btn btn-outline" 
                onClick={() => setBudgetWarningModal(null)}
              >
                Review & Edit
              </button>
              <button 
                type="button" 
                className={`btn ${budgetWarningModal.severity === 'exceeded' ? 'btn-danger' : 'btn-amber'}`}
                style={{ 
                  backgroundColor: budgetWarningModal.severity === 'exceeded' ? 'var(--rust)' : 'var(--amber-deep)',
                  color: '#fff',
                  border: 'none'
                }}
                onClick={() => {
                  const addAnother = budgetWarningModal.addAnother;
                  setBudgetWarningModal(null);
                  executeSave(addAnother);
                }}
              >
                Proceed & Save Anyway
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
