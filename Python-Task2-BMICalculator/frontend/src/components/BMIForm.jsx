import React, { useState } from 'react';
import api from '../api/client';

export default function BMIForm({ onCreated }) {
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/api/bmi', {
        weight_kg: parseFloat(weight),
        height_m: parseFloat(height),
        notes: notes.trim() || null,
      });
      setWeight('');
      setHeight('');
      setNotes('');
      onCreated(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Please enter valid numbers.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
    >
      <h2 className="text-lg font-semibold">Calculate & Log BMI</h2>
      {error && <div className="p-2.5 rounded-lg bg-red-500/10 text-red-500 text-sm">{error}</div>}
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-slate-500">Weight (kg)</label>
          <input
            type="number"
            step="0.1"
            min="10"
            max="500"
            required
            placeholder="e.g. 72.5"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
          />
        </div>
        <div>
          <label className="text-xs text-slate-500">Height (m)</label>
          <input
            type="number"
            step="0.01"
            min="0.5"
            max="2.8"
            required
            placeholder="e.g. 1.75"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
          />
        </div>
      </div>
      <div>
        <label className="text-xs text-slate-500">Notes (optional)</label>
        <input
          type="text"
          placeholder="e.g. Morning check-in"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full mt-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
        />
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm disabled:opacity-60"
      >
        {submitting ? 'Calculating...' : 'Calculate & Save'}
      </button>
    </form>
  );
}