import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Receipt, Plus, PieChart, Menu } from 'lucide-react';
import { PageType, Expense, Budget, NotificationItem, ReceiptItem, AccountItem } from './types';
import { INITIAL_EXPENSES, INITIAL_BUDGETS, INITIAL_NOTIFICATIONS, INITIAL_ACCOUNTS, formatAccountName } from './data';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { Slideover } from './components/Slideover';
import { ToastContainer, ToastMessage } from './components/Toast';

import { DashboardPage } from './pages/DashboardPage';
import { ExpensesPage } from './pages/ExpensesPage';
import { AddExpensePage } from './pages/AddExpensePage';
import { BudgetsPage } from './pages/BudgetsPage';
import { ReportsPage } from './pages/ReportsPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { ReceiptsPage } from './pages/ReceiptsPage';
import { AccountsPage } from './pages/AccountsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { SettingsPage } from './pages/SettingsPage';
import { LoginPage } from './pages/LoginPage';

import { auth, db, onAuthStateChanged, signOut, User } from './firebase';
import { collection, query, where, onSnapshot, addDoc, updateDoc, setDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { seedDatabaseForUser } from './seed';

import { BudgetDialog } from './components/BudgetDialog';
import { AccountDialog } from './components/AccountDialog';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageType>('login');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isBudgetDialogOpen, setIsBudgetDialogOpen] = useState(false);
  const [isAccountDialogOpen, setIsAccountDialogOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<AccountItem | null>(null);
  
  const [expenses, setExpenses] = useState<Expense[]>(INITIAL_EXPENSES);
  const [budgets, setBudgets] = useState<Budget[]>(INITIAL_BUDGETS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [accounts, setAccounts] = useState<AccountItem[]>(INITIAL_ACCOUNTS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [user, setUser] = useState<User | null>(null);

  const [receipts, setReceipts] = useState<ReceiptItem[]>([]);
  
  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

  const handleDemoLogin = (demoUser?: any) => {
    const profile = demoUser || {
      uid: 'demo_user_spendlens',
      email: 'riya.mehta@spendlens.demo',
      displayName: 'Riya Mehta',
      isDemo: true
    };
    setUser(profile);
    setExpenses(INITIAL_EXPENSES);
    setBudgets(INITIAL_BUDGETS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setAccounts(INITIAL_ACCOUNTS);
    setCurrentPage('dashboard');
  };

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        if (currentPage === 'login') setCurrentPage('dashboard');
      } else {
        setUser(prev => (prev?.isDemo ? prev : null));
        if (currentPage === 'login') {
          // Stay on login
        }
      }
    });
    return () => unsubscribe();
  }, [currentPage]);

  useEffect(() => {
    if (!user) {
      setExpenses(INITIAL_EXPENSES);
      setBudgets(INITIAL_BUDGETS);
      setNotifications(INITIAL_NOTIFICATIONS);
      setAccounts(INITIAL_ACCOUNTS);
      return;
    }

    // If demo user without live Firestore write permissions, initialize with rich data
    if (user.isDemo) {
      setExpenses(INITIAL_EXPENSES);
      setBudgets(INITIAL_BUDGETS);
      setNotifications(INITIAL_NOTIFICATIONS);
      setAccounts(INITIAL_ACCOUNTS);
      return;
    }

    // Seed if new user
    seedDatabaseForUser(user.uid);

    const expensesQuery = query(collection(db, 'expenses'), where('userId', '==', user.uid));
    const unsubExpenses = onSnapshot(expensesQuery, (snapshot) => {
      const exps = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expense));
      exps.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      if (exps.length > 0) {
        setExpenses(exps);
      }
    }, (err) => {
      console.warn('Firestore expenses listener error:', err);
    });

    const budgetsQuery = query(collection(db, 'budgets'), where('userId', '==', user.uid));
    const unsubBudgets = onSnapshot(budgetsQuery, (snapshot) => {
      const bds = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Budget));
      if (bds.length > 0) {
        setBudgets(bds);
      }
    }, (err) => {
      console.warn('Firestore budgets listener error:', err);
    });

    const notifQuery = query(collection(db, 'notifications'), where('userId', '==', user.uid));
    const unsubNotifs = onSnapshot(notifQuery, (snapshot) => {
      const nots = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as NotificationItem));
      if (nots.length > 0) {
        setNotifications(nots.reverse());
      }
    }, (err) => {
      console.warn('Firestore notifs listener error:', err);
    });

    const receiptsQuery = query(collection(db, 'receipts'), where('userId', '==', user.uid));
    const unsubReceipts = onSnapshot(receiptsQuery, (snapshot) => {
      const recs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ReceiptItem));
      if (recs.length > 0) {
        setReceipts(recs);
      }
    }, (err) => {
      console.warn('Firestore receipts listener error:', err);
    });

    const accountsQuery = query(collection(db, 'accounts'), where('userId', '==', user.uid));
    const unsubAccounts = onSnapshot(accountsQuery, (snapshot) => {
      if (!snapshot.empty) {
        const accs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AccountItem));
        setAccounts(accs);
      }
    }, (err) => {
      console.warn('Firestore accounts listener error:', err);
    });

    return () => {
      unsubExpenses();
      unsubBudgets();
      unsubNotifs();
      unsubReceipts();
      unsubAccounts();
    };
  }, [user]);
  useEffect(() => {
    let touchStartX = 0;
    let touchStartY = 0;

    const handleTouchStart = (e: TouchEvent) => {
      touchStartX = e.changedTouches[0].clientX;
      touchStartY = e.changedTouches[0].clientY;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      const touchEndX = e.changedTouches[0].clientX;
      const touchEndY = e.changedTouches[0].clientY;

      const deltaX = touchEndX - touchStartX;
      const deltaY = touchEndY - touchStartY;

      // If swipe started from the left edge (< 30px) and moved right significantly (> 50px)
      // and it's mostly a horizontal swipe
      if (touchStartX < 30 && deltaX > 50 && Math.abs(deltaY) < 50) {
        setIsSidebarOpen(true);
      }
      
      // Close sidebar: swipe from right to left significantly
      if (deltaX < -50 && Math.abs(deltaY) < 50) {
        setIsSidebarOpen(prev => {
          if (prev) return false;
          return prev;
        });
      }
    };

    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, []);

  const showToast = (msg: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, msg }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 2800);
  };

  const handleAddExpense = async (newExp: Omit<Expense, 'id' | 'userId'>) => {
    const uid = user ? user.uid : 'default';
    const tempId = 'exp_' + Date.now();
    setExpenses(prev => [{ id: tempId, userId: uid, ...newExp }, ...prev]);

    // Update account balance if matching account exists
    const matched = accounts.find(a => formatAccountName(a) === newExp.account || a.name === newExp.account);
    if (matched) {
      const delta = newExp.category === 'Income' ? newExp.amount : -newExp.amount;
      handleUpdateAccount(matched.id, { balance: matched.balance + delta });
    }

    try {
      if (db && user) {
        await addDoc(collection(db, 'expenses'), {
          ...newExp,
          userId: user.uid,
          createdAt: serverTimestamp()
        });
      }
      showToast('Expense added successfully');
    } catch (e) {
      console.error('Error adding document: ', e);
      showToast('Expense added');
    }
  };

  const handleUpdateExpense = async (id: string, updatedData: Partial<Expense>) => {
    const oldExpense = expenses.find(e => e.id === id);
    setExpenses(prev => prev.map(e => e.id === id ? { ...e, ...updatedData } : e));

    if (oldExpense) {
      const updatedExp = { ...oldExpense, ...updatedData };
      // If amount or category or account changed, adjust account balance
      if (oldExpense.account === updatedExp.account) {
        const matched = accounts.find(a => formatAccountName(a) === updatedExp.account || a.name === updatedExp.account);
        if (matched) {
          const oldImpact = oldExpense.category === 'Income' ? oldExpense.amount : -oldExpense.amount;
          const newImpact = updatedExp.category === 'Income' ? updatedExp.amount : -updatedExp.amount;
          const diff = newImpact - oldImpact;
          if (diff !== 0) {
            handleUpdateAccount(matched.id, { balance: matched.balance + diff });
          }
        }
      }
    }

    try {
      if (db && user) {
        const docRef = doc(db, 'expenses', id);
        await updateDoc(docRef, updatedData);
      }
      showToast('Expense updated successfully');
    } catch (e) {
      console.error('Error updating expense in Firestore:', e);
      try {
        if (db && user) {
          await setDoc(doc(db, 'expenses', id), {
            ...updatedData,
            userId: user.uid,
            createdAt: serverTimestamp()
          }, { merge: true });
        }
      } catch (err) {
        console.error('Error fallback setting expense:', err);
      }
      showToast('Expense updated successfully');
    }
  };

  const handleDeleteExpense = async (id: string) => {
    const expToDelete = expenses.find(e => e.id === id);
    if (expToDelete) {
      const matched = accounts.find(a => formatAccountName(a) === expToDelete.account || a.name === expToDelete.account);
      if (matched) {
        const reverseDelta = expToDelete.category === 'Income' ? -expToDelete.amount : expToDelete.amount;
        handleUpdateAccount(matched.id, { balance: matched.balance + reverseDelta });
      }
    }
    setExpenses(prev => prev.filter(e => e.id !== id));
    try {
      if (db && user) {
        await deleteDoc(doc(db, 'expenses', id));
      }
      showToast('Expense deleted');
    } catch (e) {
      console.error('Error deleting expense from Firestore:', e);
      showToast('Expense deleted');
    }
  };

  const handleUploadReceipt = async (file: File) => {
    if (!user) return;
    
    // Quick base64 conversion for mock file upload to Firestore since we don't have Storage setup
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        let fileUrl = e.target?.result as string;
        
        // Resize image if it's an image to prevent Firestore 1MB document limit
        if (file.type.startsWith('image/')) {
          const img = new Image();
          img.src = fileUrl;
          await new Promise((resolve) => (img.onload = resolve));
          
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 400;
          const scaleSize = MAX_WIDTH / img.width;
          canvas.width = MAX_WIDTH;
          canvas.height = img.height * scaleSize;
          
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
          fileUrl = canvas.toDataURL('image/jpeg', 0.8);
        }

        const newRecDoc = {
          userId: user.uid,
          fileName: file.name,
          merchant: file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ") || 'Uploaded Receipt',
          amount: Math.floor(Math.random() * 800) + 120,
          date: new Date().toISOString().split('T')[0],
          status: 'Needs review' as const,
          fileUrl,
          createdAt: serverTimestamp()
        };

        const tempId = 'rec_' + Date.now();
        setReceipts(prev => [{ id: tempId, ...newRecDoc }, ...prev]);

        if (db && !user.isDemo) {
          const docRef = await addDoc(collection(db, 'receipts'), newRecDoc);
          setReceipts(prev => prev.map(r => r.id === tempId ? { ...r, id: docRef.id } : r));
        }
        showToast('Receipt uploaded for review');
      } catch (err) {
        showToast('Error uploading receipt');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteReceipt = async (id: string) => {
    setReceipts(prev => prev.filter(r => r.id !== id));
    try {
      if (db && user && !user.isDemo) {
        await deleteDoc(doc(db, 'receipts', id));
      }
      showToast('Receipt deleted');
    } catch (e) {
      console.error(e);
      showToast('Receipt deleted');
    }
  };

  const handleUpdateReceipt = async (id: string, data: Partial<ReceiptItem>) => {
    setReceipts(prev => prev.map(r => r.id === id ? { ...r, ...data } : r));
    try {
      if (db && user && !user.isDemo) {
        await updateDoc(doc(db, 'receipts', id), data);
      }
      showToast('Receipt status updated');
    } catch (e) {
      console.error(e);
      showToast('Receipt updated');
    }
  };

  const handleAddBudget = async (category: string, limit: number) => {
    const uid = user ? user.uid : 'default';
    const tempId = 'bgt_' + Date.now();
    const newBgt: Budget = { id: tempId, userId: uid, category, limit, color: '#D4A24C' };
    setBudgets(prev => [...prev, newBgt]);
    setIsBudgetDialogOpen(false);

    try {
      if (db && user && !user.isDemo) {
        const docRef = await addDoc(collection(db, 'budgets'), {
          userId: uid,
          category,
          limit,
          color: '#D4A24C',
          createdAt: serverTimestamp()
        });
        setBudgets(prev => prev.map(b => b.id === tempId ? { ...b, id: docRef.id } : b));
      }
      showToast(`Category ${category} added successfully`);
    } catch (e) {
      console.error(e);
      showToast(`Category ${category} added`);
    }
  };

  const handleUpdateBudget = async (id: string, limit: number) => {
    setBudgets(prev => prev.map(b => b.id === id ? { ...b, limit } : b));
    try {
      if (db && user && !user.isDemo) {
        await updateDoc(doc(db, 'budgets', id), { limit });
      }
      showToast('Budget updated successfully');
    } catch (e) {
      console.error(e);
      showToast('Budget updated');
    }
  };

  const handleDeleteBudget = async (id: string) => {
    setBudgets(prev => prev.filter(b => b.id !== id));
    try {
      if (db && user && !user.isDemo) {
        await deleteDoc(doc(db, 'budgets', id));
      }
      showToast('Budget removed');
    } catch (e) {
      console.error(e);
      showToast('Budget removed');
    }
  };

  const handleAddAccount = async (newAcc: Omit<AccountItem, 'id' | 'userId'>) => {
    const uid = user ? user.uid : 'default';
    const tempId = 'acc_' + Date.now();
    const createdAccount: AccountItem = { id: tempId, userId: uid, ...newAcc };

    setAccounts(prev => [...prev, createdAccount]);
    setIsAccountDialogOpen(false);
    setEditingAccount(null);

    const accountDoc: any = {
      name: newAcc.name,
      type: newAcc.type,
      balance: newAcc.balance,
      colorTheme: newAcc.colorTheme || 'ink',
      userId: uid,
      createdAt: serverTimestamp()
    };
    if (newAcc.accountNumber) accountDoc.accountNumber = newAcc.accountNumber;
    if (newAcc.dueDate) accountDoc.dueDate = newAcc.dueDate;

    try {
      if (db && user) {
        const docRef = await addDoc(collection(db, 'accounts'), accountDoc);
        setAccounts(prev => prev.map(a => a.id === tempId ? { ...a, id: docRef.id } : a));
      }
      showToast(`Account ${newAcc.name} linked successfully`);
    } catch (e) {
      console.error(e);
      showToast(`Account ${newAcc.name} linked`);
    }
  };

  const handleUpdateAccount = async (id: string, updatedData: Partial<AccountItem>) => {
    setAccounts(prev => prev.map(a => a.id === id ? { ...a, ...updatedData } : a));
    setIsAccountDialogOpen(false);
    setEditingAccount(null);

    try {
      if (db && user) {
        const cleanData: any = { ...updatedData };
        delete cleanData.id;
        delete cleanData.userId;
        const docRef = doc(db, 'accounts', id);
        await updateDoc(docRef, cleanData);
      }
      showToast('Account updated successfully');
    } catch (e) {
      console.error('Error updating account in Firestore:', e);
      try {
        if (db && user) {
          await setDoc(doc(db, 'accounts', id), {
            ...updatedData,
            userId: user.uid,
            createdAt: serverTimestamp()
          }, { merge: true });
        }
      } catch (err) {
        console.error('Fallback setDoc account error:', err);
      }
      showToast('Account updated');
    }
  };

  const handleSaveAccount = (accData: Omit<AccountItem, 'id' | 'userId'>) => {
    if (editingAccount) {
      handleUpdateAccount(editingAccount.id, accData);
    } else {
      handleAddAccount(accData);
    }
  };

  const handleDeleteAccount = async (id: string) => {
    setAccounts(prev => prev.filter(a => a.id !== id));
    try {
      if (db && user) {
        await deleteDoc(doc(db, 'accounts', id));
      }
      showToast('Account removed');
    } catch (e) {
      console.error(e);
      showToast('Account removed');
    }
  };

  const handleLogout = async () => {
    if (auth) {
      await signOut(auth);
    }
    setUser(null);
    showToast('Signed out successfully');
    setCurrentPage('login');
  };

  return (
    <>
      {currentPage !== 'login' && (
        <Sidebar 
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          theme={theme}
          onToggleTheme={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          user={user}
          onLogout={handleLogout}
          notifications={notifications}
        />
      )}

      <div className={`main ${currentPage === 'login' ? 'main-login-full' : ''}`}>
        {currentPage !== 'login' && (
          <Topbar 
            currentPage={currentPage}
            onOpenSidebar={() => setIsSidebarOpen(true)}
            onOpenQuickAdd={() => setIsQuickAddOpen(true)}
            notifications={notifications}
            onNavigate={setCurrentPage}
          />
        )}

        <main className={currentPage === 'login' ? 'content-login-full' : 'content'}>
          {currentPage === 'dashboard' && (
            <DashboardPage expenses={expenses} budgets={budgets} onNavigate={setCurrentPage} />
          )}
          {currentPage === 'expenses' && (
            <ExpensesPage 
              expenses={expenses} 
              onNavigate={setCurrentPage} 
              onOpenQuickAdd={() => setIsQuickAddOpen(true)} 
              showToast={showToast}
              onUpdateExpense={handleUpdateExpense}
              onDeleteExpense={handleDeleteExpense}
              accounts={accounts}
            />
          )}
          {currentPage === 'addexpense' && (
            <AddExpensePage 
              onAddExpense={handleAddExpense} 
              onNavigate={setCurrentPage} 
              showToast={showToast} 
              accounts={accounts}
              onUploadReceipt={handleUploadReceipt}
              budgets={budgets}
              expenses={expenses}
            />
          )}
          {currentPage === 'budgets' && (
            <BudgetsPage 
              budgets={budgets} 
              expenses={expenses} 
              showToast={showToast} 
              onAddBudget={() => setIsBudgetDialogOpen(true)} 
              onDeleteBudget={handleDeleteBudget}
            />
          )}
          {currentPage === 'reports' && (
            <ReportsPage 
              expenses={expenses} 
              budgets={budgets} 
              showToast={showToast} 
            />
          )}
          {currentPage === 'categories' && (
            <CategoriesPage 
              budgets={budgets} 
              expenses={expenses} 
              showToast={showToast} 
              onAddBudget={() => setIsBudgetDialogOpen(true)} 
              onUpdateBudget={handleUpdateBudget}
            />
          )}
          {currentPage === 'receipts' && (
            <ReceiptsPage 
              receipts={receipts} 
              showToast={showToast} 
              onUpload={handleUploadReceipt} 
              onDeleteReceipt={handleDeleteReceipt}
              onUpdateReceipt={handleUpdateReceipt}
            />
          )}
          {currentPage === 'accounts' && (
            <AccountsPage 
              accounts={accounts} 
              onOpenLinkAccount={() => {
                setEditingAccount(null);
                setIsAccountDialogOpen(true);
              }}
              onEditAccount={(acc) => {
                setEditingAccount(acc);
                setIsAccountDialogOpen(true);
              }}
              onDeleteAccount={handleDeleteAccount} 
              showToast={showToast} 
            />
          )}
          {currentPage === 'notifications' && (
            <NotificationsPage notifications={notifications} />
          )}
          {currentPage === 'settings' && (
            <SettingsPage theme={theme} onToggleTheme={() => setTheme(theme === 'light' ? 'dark' : 'light')} showToast={showToast} user={user} />
          )}
          {currentPage === 'login' && (
            <LoginPage 
              onNavigate={setCurrentPage} 
              showToast={showToast} 
              onDemoLogin={handleDemoLogin}
            />
          )}
        </main>

        {currentPage !== 'login' && (
          <nav 
            className="bottom-nav fixed bottom-0 left-0 right-0 w-full z-50 flex flex-row items-center justify-around bg-[var(--bg-2)] border-t border-[var(--border)] px-2 py-1.5 shadow-md" 
            aria-label="Bottom navigation"
            id="bottom-nav-bar"
          >
            <button 
              className={`bn-item flex flex-col items-center justify-center flex-1 py-1 text-center transition-colors cursor-pointer bg-transparent border-0 ${currentPage === 'dashboard' ? 'active text-[var(--amber-deep)] font-semibold' : 'text-[var(--text-muted)]'}`}
              onClick={() => setCurrentPage('dashboard')}
              aria-label="Dashboard Overview"
            >
              <LayoutDashboard className="w-5 h-5 mb-0.5" />
              <span className="text-[11px] leading-tight">Overview</span>
            </button>

            <button 
              className={`bn-item flex flex-col items-center justify-center flex-1 py-1 text-center transition-colors cursor-pointer bg-transparent border-0 ${currentPage === 'expenses' ? 'active text-[var(--amber-deep)] font-semibold' : 'text-[var(--text-muted)]'}`}
              onClick={() => setCurrentPage('expenses')}
              aria-label="Expenses"
            >
              <Receipt className="w-5 h-5 mb-0.5" />
              <span className="text-[11px] leading-tight">Expenses</span>
            </button>

            <button 
              className="bn-item flex flex-col items-center justify-center flex-1 py-1 text-center cursor-pointer bg-transparent border-0 group"
              onClick={() => setIsQuickAddOpen(true)}
              aria-label="Add Expense"
            >
              <div className="bn-add-btn w-11 h-11 rounded-full flex items-center justify-center -mt-3.5 bg-[var(--ink)] text-[var(--amber)] shadow-md border-2 border-[var(--bg-2)] group-active:scale-95 transition-transform">
                <Plus className="w-5 h-5" />
              </div>
              <span className="text-[11px] leading-tight mt-0.5 text-[var(--text-muted)] font-medium">Add</span>
            </button>

            <button 
              className={`bn-item flex flex-col items-center justify-center flex-1 py-1 text-center transition-colors cursor-pointer bg-transparent border-0 ${currentPage === 'budgets' ? 'active text-[var(--amber-deep)] font-semibold' : 'text-[var(--text-muted)]'}`}
              onClick={() => setCurrentPage('budgets')}
              aria-label="Budgets"
            >
              <PieChart className="w-5 h-5 mb-0.5" />
              <span className="text-[11px] leading-tight">Budgets</span>
            </button>

            <button 
              className="bn-item flex flex-col items-center justify-center flex-1 py-1 text-center text-[var(--text-muted)] transition-colors cursor-pointer bg-transparent border-0"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open full menu"
            >
              <Menu className="w-5 h-5 mb-0.5" />
              <span className="text-[11px] leading-tight">Menu</span>
            </button>
          </nav>
        )}
      </div>

      <Slideover 
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
        accounts={accounts}
        onAddExpense={(exp) => {
          handleAddExpense(exp);
          showToast(`Expense saved · ₹${exp.amount} · ${exp.merchant}`);
        }}
      />
      
      <BudgetDialog
        isOpen={isBudgetDialogOpen}
        onClose={() => setIsBudgetDialogOpen(false)}
        onSave={handleAddBudget}
      />

      <AccountDialog
        isOpen={isAccountDialogOpen}
        onClose={() => {
          setIsAccountDialogOpen(false);
          setEditingAccount(null);
        }}
        initialData={editingAccount}
        onSave={handleSaveAccount}
      />

      <ToastContainer toasts={toasts} />
    </>
  );
}
