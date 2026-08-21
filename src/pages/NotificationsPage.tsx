import React, { useState } from 'react';
import { AlertTriangle, Clock, CheckCircle2, BarChart3, CheckCheck, Trash2, BellOff } from 'lucide-react';
import { NotificationItem } from '../types';

interface NotificationsPageProps {
  notifications: NotificationItem[];
  onMarkAllRead?: () => void;
  onClearAll?: () => void;
}

export const NotificationsPage: React.FC<NotificationsPageProps> = ({ 
  notifications: initialNotifications,
  onMarkAllRead,
  onClearAll 
}) => {
  const [items, setItems] = useState<NotificationItem[]>(initialNotifications);
  const [filter, setFilter] = useState<'all' | 'unread' | 'alerts'>('all');

  const filtered = items.filter(n => {
    if (filter === 'unread') return !n.read;
    if (filter === 'alerts') return n.type === 'warning' || n.type === 'alert';
    return true;
  });

  const handleMarkAll = () => {
    setItems(prev => prev.map(n => ({ ...n, read: true })));
    if (onMarkAllRead) onMarkAllRead();
  };

  const handleClear = () => {
    setItems([]);
    if (onClearAll) onClearAll();
  };

  const handleDismiss = (id: string) => {
    setItems(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div className="page active" id="page-notifications">
      <div className="section-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            className={`chip ${filter === 'all' ? 'selected' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({items.length})
          </button>
          <button 
            className={`chip ${filter === 'unread' ? 'selected' : ''}`}
            onClick={() => setFilter('unread')}
          >
            Unread ({items.filter(n => !n.read).length})
          </button>
          <button 
            className={`chip ${filter === 'alerts' ? 'selected' : ''}`}
            onClick={() => setFilter('alerts')}
          >
            Alerts
          </button>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            className="btn btn-outline btn-sm" 
            onClick={handleMarkAll}
            disabled={items.length === 0}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
          >
            <CheckCheck className="w-3.5 h-3.5" /> Mark all read
          </button>
          <button 
            className="btn btn-outline btn-sm" 
            onClick={handleClear}
            disabled={items.length === 0}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: 'var(--rust)' }}
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear all
          </button>
        </div>
      </div>

      <div className="card torn">
        {filtered.map(n => {
          return (
            <div 
              key={n.id} 
              style={{ 
                display: 'flex', 
                alignItems: 'flex-start', 
                justifyContent: 'space-between',
                gap: '14px', 
                padding: '16px', 
                borderBottom: '1px solid var(--border)',
                backgroundColor: n.read ? 'transparent' : 'rgba(212, 162, 76, 0.04)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                <div 
                  className="icon-btn" 
                  style={{ 
                    borderColor: n.type === 'warning' ? 'rgba(193,80,46,.3)' : n.type === 'alert' ? 'rgba(212,162,76,.3)' : 'rgba(79,135,118,.3)', 
                    background: n.type === 'warning' ? 'rgba(193,80,46,.08)' : n.type === 'alert' ? 'rgba(212,162,76,.1)' : 'rgba(79,135,118,.1)', 
                    flexShrink: 0 
                  }}
                >
                  {n.type === 'warning' && <AlertTriangle className="w-4 h-4 text-red-500" />}
                  {n.type === 'alert' && <Clock className="w-4 h-4 text-amber-600" />}
                  {n.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  {n.type === 'info' && <BarChart3 className="w-4 h-4 text-blue-600" />}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '13.5px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {n.title}
                    {!n.read && <span className="cat-dot" style={{ background: 'var(--amber-deep)' }} title="Unread"></span>}
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginTop: '2px' }}>{n.message}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-faint)', marginTop: '6px' }}>{n.timestamp}</div>
                </div>
              </div>

              <button 
                onClick={() => handleDismiss(n.id)}
                title="Dismiss notification"
                className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--rust)] hover:bg-black/5 transition-colors border-0 bg-transparent cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="empty" style={{ padding: '40px 20px' }}>
            <BellOff className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <div className="empty-title">No notifications</div>
            <div>You're completely caught up!</div>
          </div>
        )}
      </div>
    </div>
  );
};
