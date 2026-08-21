import React, { useState } from 'react';
import { Menu, Bell } from 'lucide-react';
import { PageType, NotificationItem } from '../types';

interface TopbarProps {
  currentPage: PageType;
  onOpenSidebar: () => void;
  onOpenQuickAdd: () => void;
  notifications: NotificationItem[];
  onNavigate: (page: PageType) => void;
}

const titles: Record<PageType, [string, string]> = {
  dashboard: ['Overview', 'Dashboard'],
  expenses: ['Overview', 'Expenses'],
  addexpense: ['Overview', 'Add expense'],
  budgets: ['Overview', 'Budgets'],
  reports: ['Overview', 'Reports & analytics'],
  categories: ['Manage', 'Categories'],
  receipts: ['Manage', 'Receipts'],
  accounts: ['Manage', 'Linked accounts'],
  notifications: ['Account', 'Notifications'],
  settings: ['Account', 'Settings'],
  login: ['Account', 'Log in'],
};

export const Topbar: React.FC<TopbarProps> = ({
  currentPage,
  onOpenSidebar,
  onOpenQuickAdd,
  notifications,
  onNavigate,
}) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;
  const [eyebrow, pagetitle] = titles[currentPage] || ['Overview', 'Dashboard'];

  if (currentPage === 'login') return null;

  return (
    <header className="topbar" id="topbar">
      <div className="topbar-left">
        <button 
          className="icon-btn hamburger" 
          onClick={onOpenSidebar} 
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div style={{ minWidth: 0 }}>
          <div className="page-eyebrow">{eyebrow}</div>
          <div className="page-title truncate">{pagetitle}</div>
        </div>
      </div>
      <div className="topbar-actions">
        <div style={{ position: 'relative' }}>
          <button 
            className="icon-btn" 
            onClick={() => setShowDropdown(!showDropdown)} 
            aria-label="Notifications"
          >
            {unreadCount > 0 && <span className="dot-badge"></span>}
            <Bell className="w-4 h-4" />
          </button>
          
          {showDropdown && (
            <>
              <div 
                style={{ position: 'fixed', inset: 0, zIndex: 65 }} 
                onClick={() => setShowDropdown(false)} 
              />
              <div className="dropdown show" onClick={(e) => e.stopPropagation()}>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', fontWeight: 600, fontSize: '13px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Notifications</span>
                  <span style={{ fontSize: '11px', color: 'var(--amber-deep)', cursor: 'pointer' }} onClick={() => { onNavigate('notifications'); setShowDropdown(false); }}>View all</span>
                </div>
                {notifications.slice(0, 4).map((n) => (
                  <div 
                    key={n.id} 
                    className="dd-item" 
                    style={{ cursor: 'pointer' }}
                    onClick={() => { onNavigate('notifications'); setShowDropdown(false); }}
                  >
                    <span 
                      className="dd-dot" 
                      style={{ 
                        background: n.type === 'warning' ? 'var(--rust)' : n.type === 'alert' ? 'var(--amber)' : 'var(--teal)' 
                      }}
                    ></span>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 600, wordBreak: 'break-word' }}>{n.title}</div>
                      <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px', wordBreak: 'break-word' }}>{n.message}</div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
        <button className="btn btn-primary btn-sm" onClick={onOpenQuickAdd}>
          + <span className="hidden sm:inline">Add </span>expense
        </button>
      </div>
    </header>
  );
};
