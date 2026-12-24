import React, { useEffect, useState } from 'react';
import api from '../api/client';
import {
  Droplets,
  Flame,
  Dumbbell,
  Footprints,
  Plus,
  TrendingUp,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

const GOALS = {
  water: 2.5,      // L
  calories: 2000,  // kcal
  workout: 45,     // min
  steps: 8000,     // steps
};

function ProgressCard({ icon: Icon, label, value, goal, unit, colorClass, barColor }) {
  const pct = Math.min(100, Math.round(((value || 0) / goal) * 100));
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        <div className={`p-2 rounded-xl ${colorClass}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="text-2xl font-bold">{value ?? 0}</span>
        <span className="text-xs text-slate-500">
          / {goal} {unit}
        </span>
      </div>
      <div className="mt-3 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-1.5 text-[11px] text-slate-500">{pct}% of daily goal</p>
    </div>
  );
}

export default function HealthLogsPanel() {
  const [logs, setLogs] = useState([]);
  const [form, setForm] = useState({
    water_liters: '2.5',
    calories_kcal: '2000',
    workout_minutes: '45',
    steps: '8000',
  });
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const loadLogs = async () => {
    const res = await api.get('/api/logs');
    setLogs(res.data);
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedToast(false);
    try {
      await api.post('/api/logs', {
        water_liters: Number(form.water_liters),
        calories_kcal: Number(form.calories_kcal),
        workout_minutes: Number(form.workout_minutes),
        steps: Number(form.steps),
      });
      await loadLogs();
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const applyPreset = (preset) => {
    setForm(preset);
  };

  const latest = logs.length > 0 ? logs[0] : null;
  const chartData = [...logs]
    .reverse()
    .map((l) => ({
      date: new Date(l.logged_at).toLocaleDateString(),
      water: l.water_liters,
      calories: l.calories_kcal,
      workout: l.workout_minutes,
      steps: l.steps,
    }));

  const avgWater =
    logs.length > 0
      ? (logs.reduce((s, l) => s + Number(l.water_liters || 0), 0) / logs.length).toFixed(1)
      : 0;
  const avgCalories =
    logs.length > 0
      ? Math.round(logs.reduce((s, l) => s + Number(l.calories_kcal || 0), 0) / logs.length)
      : 0;
  const totalWorkout = logs.reduce((s, l) => s + Number(l.workout_minutes || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            Daily Health Monitoring
          </h2>
          <p className="text-sm text-slate-500">
            Track hydration, nutrition, workouts, and steps with live analytics.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              applyPreset({ water_liters: '3.0', calories_kcal: '2200', workout_minutes: '60', steps: '10000' })
            }
            className="px-3 py-1.5 rounded-xl text-xs font-medium border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 transition"
          >
            Active Day Preset
          </button>
          <button
            type="button"
            onClick={() =>
              applyPreset({ water_liters: '2.0', calories_kcal: '1800', workout_minutes: '20', steps: '5000' })
            }
            className="px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            Rest Day Preset
          </button>
        </div>
      </div>

      {/* KPI Goal Progress Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <ProgressCard
          icon={Droplets}
          label="Water Intake"
          value={latest?.water_liters ?? 0}
          goal={GOALS.water}
          unit="L"
          colorClass="bg-cyan-500/10 text-cyan-500"
          barColor="bg-gradient-to-r from-cyan-400 to-blue-500"
        />
        <ProgressCard
          icon={Flame}
          label="Calories"
          value={latest?.calories_kcal ?? 0}
          goal={GOALS.calories}
          unit="kcal"
          colorClass="bg-amber-500/10 text-amber-500"
          barColor="bg-gradient-to-r from-amber-400 to-orange-500"
        />
        <ProgressCard
          icon={Dumbbell}
          label="Workout"
          value={latest?.workout_minutes ?? 0}
          goal={GOALS.workout}
          unit="min"
          colorClass="bg-emerald-500/10 text-emerald-500"
          barColor="bg-gradient-to-r from-emerald-400 to-teal-500"
        />
        <ProgressCard
          icon={Footprints}
          label="Steps"
          value={latest?.steps ?? 0}
          goal={GOALS.steps}
          unit="steps"
          colorClass="bg-violet-500/10 text-violet-500"
          barColor="bg-gradient-to-r from-violet-400 to-purple-500"
        />
      </div>

      {/* Log Entry Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold">Log Today's Activity</h3>
          {savedToast && (
            <span className="text-xs text-emerald-500 flex items-center gap-1 font-medium">
              <CheckCircle2 className="w-4 h-4" /> Saved!
            </span>
          )}
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Water (L)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              value={form.water_liters}
              onChange={(e) => setForm({ ...form, water_liters: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Calories (kcal)</label>
            <input
              type="number"
              min="0"
              value={form.calories_kcal}
              onChange={(e) => setForm({ ...form, calories_kcal: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Workout (min)</label>
            <input
              type="number"
              min="0"
              value={form.workout_minutes}
              onChange={(e) => setForm({ ...form, workout_minutes: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Steps</label>
            <input
              type="number"
              min="0"
              value={form.steps}
              onChange={(e) => setForm({ ...form, steps: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-sm font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20 disabled:opacity-60 transition"
          >
            <Plus className="w-4 h-4" />
            {saving ? 'Saving...' : 'Log Today'}
          </button>
        </div>
      </form>

      {/* Analytics Charts */}
      {chartData.length > 0 && (
        <>
          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="text-xs text-slate-500">Avg. Daily Water</p>
              <p className="text-xl font-bold text-cyan-500">{avgWater} L</p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="text-xs text-slate-500">Avg. Daily Calories</p>
              <p className="text-xl font-bold text-amber-500">{avgCalories} kcal</p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="text-xs text-slate-500">Total Workout Time</p>
              <p className="text-xl font-bold text-emerald-500">{totalWorkout} min</p>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-amber-500" /> Calories Intake Trend
              </h3>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="calGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#33415533" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        border: '1px solid #334155',
                        borderRadius: '12px',
                        color: '#fff',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="calories"
                      stroke="#f59e0b"
                      strokeWidth={2.5}
                      fill="url(#calGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-emerald-500" /> Workout Minutes
              </h3>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#33415533" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        border: '1px solid #334155',
                        borderRadius: '12px',
                        color: '#fff',
                      }}
                    />
                    <Bar dataKey="workout" fill="#10b981" radius={[8, 8, 0, 0]} maxBarSize={42} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Recent Logs Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 overflow-x-auto">
        <h3 className="text-base font-semibold mb-4">Recent Daily Logs</h3>
        {logs.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">No daily logs yet. Add your first entry above!</p>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-2.5 pr-4">Date & Time</th>
                <th className="py-2.5 pr-4">Water</th>
                <th className="py-2.5 pr-4">Calories</th>
                <th className="py-2.5 pr-4">Workout</th>
                <th className="py-2.5">Steps</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {logs.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                  <td className="py-3 pr-4 font-medium">
                    {new Date(l.logged_at).toLocaleString()}
                  </td>
                  <td className="py-3 pr-4 text-cyan-500 font-semibold">{l.water_liters} L</td>
                  <td className="py-3 pr-4 text-amber-500 font-semibold">{l.calories_kcal} kcal</td>
                  <td className="py-3 pr-4 text-emerald-500 font-semibold">{l.workout_minutes} min</td>
                  <td className="py-3 text-violet-500 font-semibold">{l.steps.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}