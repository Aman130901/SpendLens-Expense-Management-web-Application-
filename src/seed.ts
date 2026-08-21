import { db } from './firebase';
import { collection, writeBatch, doc, getDocs, query, where } from 'firebase/firestore';
import { INITIAL_EXPENSES, INITIAL_BUDGETS, INITIAL_NOTIFICATIONS, INITIAL_ACCOUNTS, INITIAL_RECEIPTS } from './data';

export const seedDatabaseForUser = async (userId: string) => {
  try {
    const batch = writeBatch(db);
    let seeded = false;

    const expensesRef = collection(db, 'expenses');
    const expSnap = await getDocs(query(expensesRef, where('userId', '==', userId)));
    if (expSnap.empty) {
      INITIAL_EXPENSES.forEach(exp => {
        const docRef = doc(expensesRef);
        batch.set(docRef, { ...exp, userId, createdAt: new Date() });
      });
      seeded = true;
    }

    const budgetsRef = collection(db, 'budgets');
    const budSnap = await getDocs(query(budgetsRef, where('userId', '==', userId)));
    if (budSnap.empty) {
      INITIAL_BUDGETS.forEach(bg => {
        const docRef = doc(budgetsRef);
        batch.set(docRef, { ...bg, userId, createdAt: new Date() });
      });
      seeded = true;
    }

    const notifRef = collection(db, 'notifications');
    const notSnap = await getDocs(query(notifRef, where('userId', '==', userId)));
    if (notSnap.empty) {
      INITIAL_NOTIFICATIONS.forEach(n => {
        const docRef = doc(notifRef);
        batch.set(docRef, { ...n, userId, createdAt: new Date() });
      });
      seeded = true;
    }

    const accountsRef = collection(db, 'accounts');
    const accSnap = await getDocs(query(accountsRef, where('userId', '==', userId)));
    if (accSnap.empty) {
      INITIAL_ACCOUNTS.forEach(a => {
        const docRef = doc(accountsRef);
        batch.set(docRef, { ...a, userId, createdAt: new Date() });
      });
      seeded = true;
    }

    const receiptsRef = collection(db, 'receipts');
    const recSnap = await getDocs(query(receiptsRef, where('userId', '==', userId)));
    if (recSnap.empty) {
      INITIAL_RECEIPTS.forEach(r => {
        const docRef = doc(receiptsRef);
        batch.set(docRef, { ...r, userId, createdAt: new Date() });
      });
      seeded = true;
    }

    if (seeded) {
      await batch.commit();
      console.log('Database seeded for user', userId);
    }
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};
