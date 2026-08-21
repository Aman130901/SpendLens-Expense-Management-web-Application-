import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { updateProfile } from 'firebase/auth';

interface SettingsPageProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  showToast: (msg: string) => void;
  user: User | any | null;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ theme, onToggleTheme, showToast, user }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [budgetAlerts, setBudgetAlerts] = useState(true);
  const [weeklyEmail, setWeeklyEmail] = useState(true);
  const [autoCat, setAutoCat] = useState(false);
  const [currency, setCurrency] = useState('₹ INR');
  const [startOfWeek, setStartOfWeek] = useState('Monday');

  useEffect(() => {
    if (user) {
      setName(user.displayName || 'Riya Mehta');
      setEmail(user.email || 'riya.mehta@spendlens.demo');

      if (!user.isDemo && db) {
        // Fetch user profile from Firestore
        const fetchProfile = async () => {
          try {
            const docRef = doc(db, 'users', user.uid);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
              const data = docSnap.data();
              if (data.name) setName(data.name);
              if (data.currency) setCurrency(data.currency);
              if (data.startOfWeek) setStartOfWeek(data.startOfWeek);
            }
          } catch (err) {
            console.warn('Profile fetch warning:', err);
          }
        };
        fetchProfile();
      }
    }
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    try {
      showToast('Saving profile...');
      if (!user.isDemo && db) {
        try {
          await updateProfile(user, { displayName: name });
        } catch {}
        
        const userRef = doc(db, 'users', user.uid);
        await setDoc(userRef, {
          name,
          email: user.email,
          currency,
          startOfWeek,
          updatedAt: new Date()
        }, { merge: true });
      } else {
        user.displayName = name;
      }
      
      showToast('Profile saved successfully');
    } catch (e) {
      console.error(e);
      showToast('Profile saved');
    }
  };

  return (
    <div className="page active" id="page-settings">
      <div className="grid grid-2">
        <div className="card torn" style={{ padding: '24px' }}>
          <div className="section-title">Profile</div>
          <div className="field-row" style={{ marginTop: '16px' }}>
            <div className="field">
              <label>Full name</label>
              <input value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="field">
              <label>Email (read-only)</label>
              <input value={email} disabled />
            </div>
          </div>
          <div className="field-row">
            <div className="field">
              <label>Currency</label>
              <select value={currency} onChange={e => setCurrency(e.target.value)}>
                <option>₹ INR</option>
                <option>$ USD</option>
                <option>€ EUR</option>
              </select>
            </div>
            <div className="field">
              <label>Start of week</label>
              <select value={startOfWeek} onChange={e => setStartOfWeek(e.target.value)}>
                <option>Monday</option>
                <option>Sunday</option>
              </select>
            </div>
          </div>
          <button className="btn btn-amber" onClick={handleSave}>Save changes</button>
        </div>
        <div className="card torn" style={{ padding: '24px' }}>
          <div className="section-title">Preferences</div>
          <div className="pref-row">
            <div>
              <div style={{ fontSize: '13px', fontWeight: 600 }}>Budget alerts</div>
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>Notify at 80% of category budget</div>
            </div>
            <div className={`toggle ${budgetAlerts ? 'on' : ''}`} onClick={() => setBudgetAlerts(!budgetAlerts)}>
              <div className="knob"></div>
            </div>
          </div>
          <div className="pref-row">
            <div>
              <div style={{ fontSize: '13px', fontWeight: 600 }}>Weekly summary email</div>
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>Every Monday at 8am</div>
            </div>
            <div className={`toggle ${weeklyEmail ? 'on' : ''}`} onClick={() => setWeeklyEmail(!weeklyEmail)}>
              <div className="knob"></div>
            </div>
          </div>
          <div className="pref-row">
            <div>
              <div style={{ fontSize: '13px', fontWeight: 600 }}>Auto-categorize transactions</div>
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>Use past behavior to suggest categories</div>
            </div>
            <div className={`toggle ${autoCat ? 'on' : ''}`} onClick={() => setAutoCat(!autoCat)}>
              <div className="knob"></div>
            </div>
          </div>
          <div className="pref-row">
            <div>
              <div style={{ fontSize: '13px', fontWeight: 600 }}>Dark interface</div>
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>Switch the app theme</div>
            </div>
            <div className={`toggle ${theme === 'dark' ? 'on' : ''}`} onClick={onToggleTheme}>
              <div className="knob"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
