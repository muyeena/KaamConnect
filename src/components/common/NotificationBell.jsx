import React, { useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  fetchUserNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../services/notificationService';
import { formatRelativeDate } from '../../utils/formatters';

export default function NotificationBell({ onOpenAll }) {
  const { user, isAuthenticated, isFirebaseConfigured } = useAuth();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadNotifications = async () => {
    if (!isAuthenticated || !isFirebaseConfigured || !user?.uid) return;
    setLoading(true);
    try {
      const list = await fetchUserNotifications(user.uid, 15);
      setItems(list);
    } catch (err) {
      console.warn('Could not load notifications:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [user?.uid, isAuthenticated, isFirebaseConfigured]);

  const unreadCount = items.filter((n) => !n.read).length;

  const handleMarkRead = async (notification) => {
    if (notification.read) return;
    try {
      await markNotificationRead(notification.id);
      setItems((prev) =>
        prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n))
      );
    } catch (err) {
      console.warn('Mark read failed:', err.message);
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllNotificationsRead(items);
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      console.warn('Mark all read failed:', err.message);
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) loadNotifications();
        }}
        aria-label="Notifications"
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-navy-800 transition hover:border-teal-300 hover:bg-teal-50/50"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white shadow-sm">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-elevated z-50 sm:w-96 animate-scale-in">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <span className="font-display text-sm font-bold text-navy-900">Notifications</span>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAll}
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {loading ? (
              <p className="px-4 py-8 text-center text-xs text-slate-500">Loading updates...</p>
            ) : items.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-slate-500">
                You’re all caught up! No notifications yet.
              </p>
            ) : (
              items.map((n) => (
                <button
                  key={n.id}
                  onClick={() => handleMarkRead(n)}
                  className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-slate-50 ${
                    !n.read ? 'bg-teal-50/40' : ''
                  }`}
                >
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      !n.read ? 'bg-teal-500' : 'bg-transparent'
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-navy-900">{n.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{n.message}</p>
                    <p className="mt-1 text-[11px] font-medium text-slate-400">
                      {formatRelativeDate(n.createdAtMs)}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
          {onOpenAll && (
            <button
              onClick={() => {
                setOpen(false);
                onOpenAll();
              }}
              className="w-full border-t border-slate-100 bg-slate-50 py-2.5 text-xs font-semibold text-navy-800 hover:bg-slate-100"
            >
              View All Notifications
            </button>
          )}
        </div>
      )}
    </div>
  );
}
