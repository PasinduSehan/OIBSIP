import React, { useEffect, useState } from 'react';
import { useAuth } from './context/AuthContext';
import api from './api/client';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import BMIForm from './components/BMIForm';
import ResultCard from './components/ResultCard';
import ActionPlanCard from './components/ActionPlanCard';
import TrendChart from './components/TrendChart';
import HistoryTable from './components/HistoryTable';
import HealthLogsPanel from './components/HealthLogsPanel';
import AssistantPanel from './components/AssistantPanel';
import NotificationsPanel from './components/NotificationsPanel';
import AdminPanel from './components/AdminPanel';
import ProfilePanel from './components/ProfilePanel';
import FloatingAssistant from './components/FloatingAssistant';
import {
  Activity,
  BarChart3,
  TrendingUp,
  Target,
  Download,
  FileText,
  Sparkles,
  Droplets,
  Flame,
  Dumbbell,
  Footprints,
  ArrowRight,
} from 'lucide-react';

function BMIScaleGauge({ bmi }) {
  // Map BMI 14..40 -> 0..100%
  const clamped = bmi ? Math.min(40, Math.max(14, bmi)) : 21;
  const pct = ((clamped - 14) / (40 - 14)) * 100;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold">BMI Zone Indicator</h3>
          <p className="text-xs text-slate-500">Where your latest score sits on the WHO scale</p>
        </div>
        {bmi && (
          <span className="text-sm font-bold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500">
            {bmi} BMI
          </span>
        )}
      </div>

      <div className="relative h-4 rounded-full overflow-hidden flex mt-4">
        <div className="w-[17.3%] bg-sky-400" title="Underweight (<18.5)" />
        <div className="w-[25%] bg-emerald-500" title="Normal (18.5 - 24.9)" />
        <div className="w-[19.2%] bg-amber-400" title="Overweight (25 - 29.9)" />
        <div className="flex-1 bg-rose-500" title="Obese (30+)" />
      </div>

      {bmi && (
        <div className="relative h-4 -mt-5 pointer-events-none">
          <div
            className="absolute top-0 -translate-x-1/2 flex flex-col items-center transition-all duration-500"
            style={{ left: `${pct}%` }}
          >
            <div className="w-4 h-4 rounded-full bg-white border-4 border-slate-900 dark:border-emerald-300 shadow-lg" />
          </div>
        </div>
      )}

      <div className="flex justify-between text-[11px] text-slate-500 mt-3 font-medium">
        <span>{"Underweight (<18.5)"}</span>
        <span className="text-emerald-500">Normal (18.5–24.9)</span>
        <span className="text-amber-500">Overweight (25–29.9)</span>
        <span className="text-rose-500">Obese (30+)</span>
      </div>
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, sub, iconBg }) {
  return (
    <div className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm hover:border-emerald-500/40 transition-all">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <div className={`p-2 rounded-xl ${iconBg} group-hover:scale-110 transition-transform`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <p className="text-2xl font-bold tracking-tight">{value}</p>
      {sub && <p className="text-[11px] text-slate-500 mt-1">{sub}</p>}
    </div>
  );
}

export default function App() {
  const { user, loading } = useAuth();
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') !== 'light');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [latestLog, setLatestLog] = useState(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const refreshData = async () => {
    if (!user) return;
    const [hist, sum, notifs, logs] = await Promise.all([
      api.get('/api/bmi/history'),
      api.get('/api/analytics/summary'),
      api.get('/api/notifications'),
      api.get('/api/logs'),
    ]);
    setRecords(hist.data);
    setSummary(sum.data);
    setNotifications(notifs.data);
    setLatestLog(logs.data.length > 0 ? logs.data[0] : null);
  };

  useEffect(() => {
    refreshData();
  }, [user]);

  const handleDelete = async (id) => {
    await api.delete(`/api/bmi/${id}`);
    refreshData();
  };

  const downloadExport = async (type) => {
    const res = await api.get(`/api/export/${type}`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = type === 'pdf' ? 'health_report.pdf' : 'bmi_history.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  };

  const latest = records.length > 0 ? records[records.length - 1] : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      <Navbar
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        notifications={notifications}
        onRefresh={refreshData}
      />

      {loading ? (
        <div className="py-20 text-center text-slate-500">Loading...</div>
      ) : !user ? (
        <AuthModal />
      ) : (
        <>
          <main className="max-w-7xl mx-auto px-4 py-6 space-y-6 pb-24">
            {activeTab === 'dashboard' && (
              <>
                {/* Hero Welcome Banner */}
                <div className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 p-6 text-white shadow-lg shadow-emerald-500/10">
                  <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-white/10 blur-2xl" />
                  <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-xs font-medium mb-2 backdrop-blur">
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        Personal Health Overview
                      </div>
                      <h1 className="text-2xl sm:text-3xl font-bold">
                        Welcome back, {user.full_name}
                      </h1>
                      <p className="text-sm text-emerald-50/90 mt-1">
                        {latest
                          ? `Your latest BMI is ${latest.bmi} (${latest.category}). Keep tracking consistently!`
                          : 'Log your first BMI measurement below to unlock personalized insights.'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => downloadExport('csv')}
                        className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1.5 backdrop-blur transition"
                      >
                        <Download className="w-3.5 h-3.5" /> CSV
                      </button>
                      <button
                        onClick={() => downloadExport('pdf')}
                        className="px-3.5 py-2 rounded-xl bg-white text-emerald-700 hover:bg-emerald-50 text-xs font-semibold flex items-center gap-1.5 shadow-sm transition"
                      >
                        <FileText className="w-3.5 h-3.5" /> PDF Report
                      </button>
                    </div>
                  </div>
                </div>

                {/* KPI Cards */}
                {summary && (
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <KpiCard
                      icon={BarChart3}
                      label="Total Records"
                      value={summary.total_records}
                      sub="BMI check-ins logged"
                      iconBg="bg-emerald-500/10 text-emerald-500"
                    />
                    <KpiCard
                      icon={Activity}
                      label="Average BMI"
                      value={summary.average_bmi ?? '—'}
                      sub={latest ? `Latest: ${latest.category}` : 'No records yet'}
                      iconBg="bg-cyan-500/10 text-cyan-500"
                    />
                    <KpiCard
                      icon={TrendingUp}
                      label="Trend"
                      value={summary.trend.replace('_', ' ')}
                      sub="Based on recent logs"
                      iconBg="bg-violet-500/10 text-violet-500"
                    />
                    <KpiCard
                      icon={Target}
                      label="To Target Weight"
                      value={
                        summary.weight_to_target_kg !== null
                          ? `${summary.weight_to_target_kg} kg`
                          : '—'
                      }
                      sub={
                        user.target_weight_kg
                          ? `Target: ${user.target_weight_kg} kg`
                          : 'Set target in Profile'
                      }
                      iconBg="bg-amber-500/10 text-amber-500"
                    />
                  </div>
                )}

                {/* BMI Scale Gauge */}
                <BMIScaleGauge bmi={latest?.bmi} />

                {/* Latest Daily Health Snapshot */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-semibold">Latest Daily Health Snapshot</h3>
                      <p className="text-xs text-slate-500">
                        {latestLog
                          ? `Updated ${new Date(latestLog.logged_at).toLocaleString()}`
                          : 'No daily health log recorded yet'}
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab('logs')}
                      className="text-xs font-semibold text-emerald-500 hover:underline flex items-center gap-1"
                    >
                      Open Health Logs <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center gap-3">
                      <Droplets className="w-5 h-5 text-cyan-500" />
                      <div>
                        <p className="text-[11px] text-slate-500">Water</p>
                        <p className="text-sm font-bold">{latestLog ? `${latestLog.water_liters} L` : '—'}</p>
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center gap-3">
                      <Flame className="w-5 h-5 text-amber-500" />
                      <div>
                        <p className="text-[11px] text-slate-500">Calories</p>
                        <p className="text-sm font-bold">{latestLog ? `${latestLog.calories_kcal} kcal` : '—'}</p>
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center gap-3">
                      <Dumbbell className="w-5 h-5 text-emerald-500" />
                      <div>
                        <p className="text-[11px] text-slate-500">Workout</p>
                        <p className="text-sm font-bold">{latestLog ? `${latestLog.workout_minutes} min` : '—'}</p>
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center gap-3">
                      <Footprints className="w-5 h-5 text-violet-500" />
                      <div>
                        <p className="text-[11px] text-slate-500">Steps</p>
                        <p className="text-sm font-bold">{latestLog ? latestLog.steps.toLocaleString() : '—'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Calculator & Latest Result */}
                <div className="grid lg:grid-cols-2 gap-6">
                  <BMIForm onCreated={refreshData} />
                  <ResultCard record={latest} />
                </div>

                {latest && <ActionPlanCard plan={latest.action_plan} />}
                <TrendChart records={records} />
                <HistoryTable records={records} onDelete={handleDelete} />
              </>
            )}

            {activeTab === 'logs' && <HealthLogsPanel />}
            {activeTab === 'assistant' && <AssistantPanel />}
            {activeTab === 'profile' && <ProfilePanel onUpdated={refreshData} />}
            {activeTab === 'notifications' && (
              <NotificationsPanel notifications={notifications} onRefresh={refreshData} />
            )}
            {activeTab === 'admin' && user.role === 'admin' && <AdminPanel />}
          </main>

          {/* 3D Floating AI Robot Assistant */}
          <FloatingAssistant />
        </>
      )}
    </div>
  );
}