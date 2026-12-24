import React from 'react';

export default function ResultCard({ record }) {
  if (!record) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 flex items-center justify-center text-slate-500 text-sm">
        Submit your weight and height to see your BMI score & metabolic insights.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-500">Latest BMI Score</p>
          <p className="text-4xl font-extrabold mt-1" style={{ color: record.color }}>
            {record.bmi}
          </p>
        </div>
        <span
          className="px-3 py-1 rounded-full text-xs font-semibold text-white"
          style={{ backgroundColor: record.color }}
        >
          {record.category}
        </span>
      </div>

      <p className="text-sm text-slate-600 dark:text-slate-300">{record.advice}</p>

      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-center">
        <div>
          <p className="text-[11px] text-slate-500">Healthy Range</p>
          <p className="text-sm font-semibold">
            {record.healthy_range_kg?.min_kg}–{record.healthy_range_kg?.max_kg} kg
          </p>
        </div>
        <div>
          <p className="text-[11px] text-slate-500">BMR</p>
          <p className="text-sm font-semibold">{record.bmr ? `${Math.round(record.bmr)} kcal` : '—'}</p>
        </div>
        <div>
          <p className="text-[11px] text-slate-500">TDEE</p>
          <p className="text-sm font-semibold">{record.tdee ? `${Math.round(record.tdee)} kcal` : '—'}</p>
        </div>
      </div>
    </div>
  );
}