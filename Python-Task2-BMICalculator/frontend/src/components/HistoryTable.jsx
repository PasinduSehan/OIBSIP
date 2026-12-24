import React from 'react';
import { Trash2, Download } from 'lucide-react';
import api from '../api/client';

export default function HistoryTable({ records, onDelete }) {
  const downloadFile = async (type) => {
    const res = await api.get(`/api/export/${type}`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = type === 'csv' ? 'bmi_history.csv' : 'bmi_health_report.pdf';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="text-lg font-semibold">History Records</h3>
        <div className="flex gap-2">
          <button
            onClick={() => downloadFile('csv')}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
          <button
            onClick={() => downloadFile('pdf')}
            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" /> PDF Report
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="py-2 pr-3">Date</th>
              <th className="py-2 pr-3">Weight</th>
              <th className="py-2 pr-3">Height</th>
              <th className="py-2 pr-3">BMI</th>
              <th className="py-2 pr-3">Category</th>
              <th className="py-2 pr-3">Notes</th>
              <th className="py-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {records.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-6 text-center text-slate-500">No records saved yet.</td>
              </tr>
            ) : (
              [...records].reverse().map((r) => (
                <tr key={r.id} className="border-b border-slate-100 dark:border-slate-800/60">
                  <td className="py-2.5 pr-3">{new Date(r.recorded_at).toLocaleDateString()}</td>
                  <td className="py-2.5 pr-3">{r.weight_kg} kg</td>
                  <td className="py-2.5 pr-3">{r.height_m} m</td>
                  <td className="py-2.5 pr-3 font-semibold">{r.bmi}</td>
                  <td className="py-2.5 pr-3">
                    <span className="px-2 py-0.5 rounded-full text-xs text-white" style={{ backgroundColor: r.color }}>
                      {r.category}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-slate-500">{r.notes || '—'}</td>
                  <td className="py-2.5 text-right">
                    <button
                      onClick={() => onDelete(r.id)}
                      className="text-red-500 hover:bg-red-500/10 p-1.5 rounded-lg"
                      title="Delete record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}