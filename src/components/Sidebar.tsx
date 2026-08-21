import React from 'react';
import { 
  LayoutDashboard, 
  Receipt, 
  PieChart, 
  BarChart3, 
  Tag, 
  FileText, 
  CreditCard, 
  Bell, 
  Settings, 
  LogIn, 
  Sun, 
  Moon,
  LogOut,
  X
} from 'lucide-react';
import { PageType, NotificationItem } from '../types';
import { User } from '../firebase';

interface SidebarProps {
  currentPage: PageType;
  onNavigate: (page: PageType) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  isOpen: boolean;
  onClose: () => void;
  user: User | any | null;
  onLogout: () => void;
  notifications: NotificationItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onNavigate,
  theme,
  onToggleTheme,
  isOpen,
  onClose,
  user,
  onLogout,
  notifications
}) => {
  const unreadCount = notifications.filter(n => !n.read).length;

  const navItems = [
    { id: 'dashboard' as PageType, label: 'Dashboard', icon: LayoutDashboard, section: 'Overview' },
    { id: 'expenses' as PageType, label: 'Expenses', icon: Receipt, section: 'Overview' },
    { id: 'budgets' as PageType, label: 'Budgets', icon: PieChart, section: 'Overview', badge: unreadCount > 0 ? String(unreadCount) : undefined },
    { id: 'reports' as PageType, label: 'Reports', icon: BarChart3, section: 'Overview' },
    { id: 'categories' as PageType, label: 'Categories', icon: Tag, section: 'Manage' },
    { id: 'receipts' as PageType, label: 'Receipts', icon: FileText, section: 'Manage' },
    { id: 'accounts' as PageType, label: 'Accounts', icon: CreditCard, section: 'Manage' },
    { id: 'notifications' as PageType, label: 'Notifications', icon: Bell, section: 'Account', badge: unreadCount > 0 ? String(unreadCount) : undefined },
    { id: 'settings' as PageType, label: 'Settings', icon: Settings, section: 'Account' },
    { id: 'login' as PageType, label: user ? 'Account Profile' : 'Login screen', icon: user ? LogOut : LogIn, section: 'Account' },
  ];

  return (
    <>
      <div 
        className={`sidebar-backdrop ${isOpen ? 'show' : ''}`} 
        onClick={onClose} 
        aria-hidden="true" 
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Sidebar navigation">
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-mark"></div>
            <span className="brand-name">SpendLens</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button className="theme-toggle" onClick={onToggleTheme} aria-label="Toggle theme">
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button className="sidebar-close-btn" onClick={onClose} aria-label="Close sidebar">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="brand-sub">Every rupee, itemised</div>

        <nav>
          <div className="nav-label">Overview</div>
          {navItems.filter(i => i.section === 'Overview').map(item => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                className={`nav-item ${active ? 'active' : ''}`}
                onClick={() => { onNavigate(item.id); onClose(); }}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
                {item.badge && <span className="nav-badge">{item.badge}</span>}
              </button>
            );
          })}

          <div className="nav-label">Manage</div>
          {navItems.filter(i => i.section === 'Manage').map(item => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                className={`nav-item ${active ? 'active' : ''}`}
                onClick={() => { onNavigate(item.id); onClose(); }}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
                {item.badge && <span className="nav-badge">{item.badge}</span>}
              </button>
            );
          })}

          <div className="nav-label">Account</div>
          {navItems.filter(i => i.section === 'Account').map(item => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                className={`nav-item ${active ? 'active' : ''}`}
                onClick={() => { 
                  if (item.id === 'login' && user) {
                    onLogout();
                  } else {
                    onNavigate(item.id);
                  }
                  onClose(); 
                }}
              >
                <Icon className="w-4 h-4" />
                <span>{item.id === 'login' && user ? 'Sign out' : item.label}</span>
                {item.badge && <span className="nav-badge">{item.badge}</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-foot">
          <div className="avatar">
            {user?.email ? user.email.substring(0, 2).toUpperCase() : 'RM'}
          </div>
          <div>
            <div className="who">{user?.displayName || user?.email?.split('@')[0] || 'Riya Mehta'}</div>
            <div className="role">{user?.isDemo ? 'Demo Mode (Active)' : user ? 'Firebase Auth' : 'Personal plan'}</div>
          </div>
        </div>
      </aside>
    </>
  );
};
