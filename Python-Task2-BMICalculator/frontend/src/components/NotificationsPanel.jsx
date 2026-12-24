import React from 'react';
import api from '../api/client';

export default function NotificationsPanel({ notifications, onRefresh }) {
  const markAll = async () => {
    await api.post('/api/notifications/mark-all-read');
    onRefresh();
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Notifications & Alerts</h3>
        <button onClick={markAll} className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700">
          Mark all read
        </button>
      </div>
      <div className="space-y-2">
        {notifications.length === 0 ? (
          <p className="text-sm text-slate-500">No alerts yet.</p>
        ) : notifications.map((n) => (
          <div
            key={n.id}
            className={`p-3 rounded-xl border ${
              n.is_read
                ? 'border-slate-200 dark:border-slate-800 opacity-70'
                : 'border-emerald-500/40 bg-emerald-500/5'
            }`}
          >
            <p className="text-sm font-semibold">{n.title}</p>
            <p className="text-xs text-slate-500 mt-0.5">{n.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}