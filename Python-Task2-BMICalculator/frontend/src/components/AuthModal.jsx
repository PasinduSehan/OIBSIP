import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Activity,
  Eye,
  EyeOff,
  HeartPulse,
  Flame,
  Droplets,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Mail,
  Lock,
  User,
} from 'lucide-react';

function getPasswordStrength(pw) {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  return score;
}

export default function AuthModal() {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    age: 24,
    gender: 'male',
    activity_level: 'moderate',
    target_weight_kg: 68,
  });

  const pwStrength = getPasswordStrength(form.password);
  const strengthLabels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = [
    'bg-slate-300 dark:bg-slate-700',
    'bg-rose-500',
    'bg-amber-400',
    'bg-cyan-400',
    'bg-emerald-500',
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        await login(form.email, form.password);
      } else {
        await register({
          ...form,
          age: form.age ? Number(form.age) : null,
          target_weight_kg: form.target_weight_kg ? Number(form.target_weight_kg) : null,
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          'Authentication failed. Please double-check your email and password.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-65px)] flex items-center justify-center px-4 py-10 relative overflow-hidden">
      {/* Ambient Background Glows */}
      <div className="pointer-events-none absolute -top-32 left-10 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 right-10 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl" />

      <div className="relative z-10 w-full max-w-5xl grid lg:grid-cols-12 rounded-[2rem] overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shadow-2xl">
        {/* LEFT SIDE: Modern Health Hero Panel */}
        <div className="relative hidden lg:flex lg:col-span-6 flex-col justify-between p-10 bg-gradient-to-br from-emerald-950 via-slate-950 to-teal-950 text-white overflow-hidden">
          <div className="absolute -top-20 -left-20 w-72 h-72 bg-emerald-500/25 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -right-16 w-72 h-72 bg-cyan-500/20 rounded-full blur-3xl" />

          {/* Top Brand */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-2.5 font-bold text-xl">
              <div className="p-2 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 shadow-inner">
                <Activity className="w-6 h-6 text-emerald-400" />
              </div>
              <span>
                Smart BMI <span className="text-emerald-400">Pro</span>
              </span>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 border border-white/10 text-[11px] font-medium text-emerald-200">
              <Sparkles className="w-3 h-3 text-amber-300" /> AI Powered
            </span>
          </div>

          {/* Center Image + Floating 3D Glass Cards */}
          <div className="relative z-10 my-8 h-72">
            <img
              src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=80"
              alt="Modern fitness and health tracking"
              className="w-full h-full object-cover rounded-3xl opacity-80 border border-white/15 shadow-2xl"
            />
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />

            {/* Floating Card 1 */}
            <div className="animate-float-slow absolute -top-4 -right-4 px-4 py-3 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-emerald-400/30 shadow-xl flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/20">
                <HeartPulse className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-[10px] text-slate-300 uppercase tracking-wider">BMI Score</p>
                <p className="text-sm font-bold text-white">21.8 • Healthy</p>
              </div>
            </div>

            {/* Floating Card 2 */}
            <div className="animate-float-reverse absolute -bottom-4 -left-4 px-4 py-3 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-amber-400/30 shadow-xl flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-500/20">
                <Flame className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <p className="text-[10px] text-slate-300 uppercase tracking-wider">Daily TDEE</p>
                <p className="text-sm font-bold text-white">2,140 kcal</p>
              </div>
            </div>

            {/* Floating Card 3 */}
            <div className="animate-float-slow absolute bottom-12 -right-5 px-3.5 py-2 rounded-xl bg-slate-900/85 backdrop-blur-md border border-cyan-400/30 shadow-xl flex items-center gap-2">
              <Droplets className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-semibold">2.5L Target</span>
            </div>
          </div>

          {/* Bottom Copy */}
          <div className="relative z-10 space-y-2">
            <h2 className="text-2xl font-bold leading-snug">
              Track smarter. Live healthier. Reach your target weight.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Get real-time BMI analytics, BMR/TDEE calculations, interactive daily checklists,
              and a 3D AI health coach tailored to your body metrics.
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs text-emerald-300">
              <ShieldCheck className="w-4 h-4" />
              <span>Protected with JWT Authentication & bcrypt Hashing</span>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE: Login & Register Form */}
        <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-center">
          {/* Mobile Header */}
          <div className="flex lg:hidden items-center gap-2 font-bold text-lg mb-6">
            <Activity className="w-5 h-5 text-emerald-500" />
            <span>
              Smart BMI <span className="text-emerald-500">Pro</span>
            </span>
          </div>

          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {isLogin ? 'Welcome back' : 'Create your account'}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {isLogin
                ? 'Sign in to continue tracking your health & fitness journey.'
                : 'Enter your details below for accurate BMR, TDEE & goal tracking.'}
            </p>
          </div>

          {/* Sliding Tab Switcher */}
          <div className="relative flex rounded-2xl bg-slate-100 dark:bg-slate-800 p-1.5 mb-6">
            <div
              className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] rounded-xl bg-white dark:bg-slate-950 shadow-sm transition-all duration-300 ease-out ${
                isLogin ? 'left-1.5' : 'left-[calc(50%+3px)]'
              }`}
            />
            <button
              type="button"
              onClick={() => {
                setIsLogin(true);
                setError('');
              }}
              className={`relative z-10 flex-1 py-2 text-sm font-semibold transition-colors ${
                isLogin ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setIsLogin(false);
                setError('');
              }}
              className={`relative z-10 flex-1 py-2 text-sm font-semibold transition-colors ${
                !isLogin ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-500 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="e.g. Pasindu Weerathunga"
                    required
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Minimum 8 characters"
                  required
                  minLength={8}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-500 transition"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Password Strength Meter (Register only) */}
              {!isLogin && form.password.length > 0 && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1 h-1.5">
                    {[1, 2, 3, 4].map((lvl) => (
                      <div
                        key={lvl}
                        className={`flex-1 rounded-full transition-all ${
                          pwStrength >= lvl ? strengthColors[pwStrength] : 'bg-slate-200 dark:bg-slate-800'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Strength: <span className="font-semibold">{strengthLabels[pwStrength]}</span>
                  </p>
                </div>
              )}
            </div>

            {!isLogin && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Age (Years)
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="120"
                    placeholder="e.g. 24"
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Gender
                  </label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Activity Level
                  </label>
                  <select
                    value={form.activity_level}
                    onChange={(e) => setForm({ ...form, activity_level: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  >
                    <option value="sedentary">Sedentary</option>
                    <option value="light">Light Exercise</option>
                    <option value="moderate">Moderate</option>
                    <option value="active">Active</option>
                    <option value="very_active">Very Active</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Target Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="20"
                    max="400"
                    placeholder="e.g. 68"
                    value={form.target_weight_kg}
                    onChange={(e) => setForm({ ...form, target_weight_kg: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 transition active:scale-[0.98] disabled:opacity-60"
            >
              {loading ? 'Please wait...' : isLogin ? 'Sign In to Dashboard' : 'Create Free Account'}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}