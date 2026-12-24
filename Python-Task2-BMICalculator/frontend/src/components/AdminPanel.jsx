import React, { useEffect, useState } from 'react';
import api from '../api/client';

export default function AdminPanel() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.get('/api/admin/stats').then((r) => setStats(r.data));
    api.get('/api/admin/users').then((r) => setUsers(r.data));
  }, []);

  return (
    <div className="space-y-6">
      {stats && (
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <p className="text-xs text-slate-500">Total Users</p>
            <p className="text-2xl font-bold mt-1">{stats.total_users}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <p className="text-xs text-slate-500">Total BMI Records</p>
            <p className="text-2xl font-bold mt-1">{stats.total_records}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <p className="text-xs text-slate-500">Categories</p>
            <p className="text-xs mt-2">{JSON.stringify(stats.category_distribution)}</p>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
        <h3 className="text-lg font-semibold mb-3">Registered Users</h3>
        <div className="space-y-2 text-sm">
          {users.map((u) => (
            <div key={u.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex justify-between">
              <span>{u.full_name} ({u.email}) — <span className="uppercase text-xs text-emerald-500">{u.role}</span></span>
              <span>{u.records_count} records</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}