import React, { useState, useEffect } from 'react';
import {
  Droplets,
  Utensils,
  Dumbbell,
  Play,
  CheckCircle2,
  Circle,
  Sparkles,
  RotateCcw,
} from 'lucide-react';

const CHECKLIST_BY_CATEGORY = {
  Underweight: [
    'Add 300–500 kcal nutrient-dense surplus (oats, nuts, eggs, avocado)',
    'Eat 1.6g protein per kg body weight across 3–4 meals',
    'Complete 30–40 min resistance/strength training',
    'Drink 2L+ water and get 7.5–8 hours sleep for recovery',
  ],
  Normal: [
    'Maintain balanced calories around your daily TDEE',
    'Keep a 40% carbs / 30% protein / 30% healthy fats plate',
    'Hit 30 min moderate exercise or 8,000+ steps',
    'Log water intake and sleep consistently',
  ],
  Overweight: [
    'Stay in a gentle 300–500 kcal daily deficit (no crash dieting)',
    'Swap sugary drinks for water or unsweetened tea',
    'Walk 8,000–10,000 steps or do 35 min cardio + light strength',
    'Include high-protein, high-fiber foods to stay full longer',
  ],
  Obese: [
    'Start with a manageable 400–500 kcal deficit and track meals',
    'Focus on low-impact movement (brisk walking, swimming, cycling)',
    'Prioritize whole foods, lean protein, and vegetables at every meal',
    'Drink your daily water target before meals',
  ],
};

const WEEK1_STARTER = {
  Underweight: 'Week 1 Focus: Build meal consistency — add one extra high-calorie healthy snack daily and 3 light strength sessions.',
  Normal: 'Week 1 Focus: Protect your momentum — lock in 3–4 workouts and keep your weekly weight within ±0.5 kg.',
  Overweight: 'Week 1 Focus: Cut liquid calories and aim for 20–30 min brisk walking every day after meals.',
  Obese: 'Week 1 Focus: Start small and sustainable — 15–20 min daily walks, regular meal times, and plenty of water.',
};

export default function ActionPlanCard({ plan }) {
  const [started, setStarted] = useState(false);
  const [checked, setChecked] = useState({});

  if (!plan) return null;

  const summary = plan.summary || '';
  const lowerSummary = summary.toLowerCase();
  let category = 'Normal';
  if (lowerSummary.includes('gain') || lowerSummary.includes('underweight')) category = 'Underweight';
  else if (lowerSummary.includes('obese')) category = 'Obese';
  else if (lowerSummary.includes('lose') || lowerSummary.includes('deficit') || lowerSummary.includes('overweight')) {
    category = 'Overweight';
  }

  const tasks = CHECKLIST_BY_CATEGORY[category] || CHECKLIST_BY_CATEGORY.Normal;
  const storageKey = `smart_bmi_plan_${category}`;

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
      if (saved.started) setStarted(true);
      if (saved.checked) setChecked(saved.checked);
    } catch {
      // ignore storage errors
    }
  }, [storageKey]);

  const saveState = (nextStarted, nextChecked) => {
    setStarted(nextStarted);
    setChecked(nextChecked);
    try {
      localStorage.setItem(storageKey, JSON.stringify({ started: nextStarted, checked: nextChecked }));
    } catch {
      // ignore storage errors
    }
  };

  const toggleTask = (idx) => {
    const next = { ...checked, [idx]: !checked[idx] };
    saveState(true, next);
  };

  const resetChecklist = () => {
    saveState(true, {});
  };

  const completedCount = tasks.filter((_, i) => checked[i]).length;
  const progressPct = Math.round((completedCount / tasks.length) * 100);

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-500" /> Personalized Action Plan
          </h3>
          <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium mt-0.5">
            {plan.summary}
          </p>
          <p className="text-xs text-slate-500 mt-1">{plan.daily_calorie_guidance}</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-full bg-cyan-500/10 text-cyan-500 text-xs font-semibold flex items-center gap-1.5">
            <Droplets className="w-3.5 h-3.5" /> {plan.hydration_liters} L / day
          </span>
          {!started ? (
            <button
              onClick={() => saveState(true, checked)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition"
            >
              <Play className="w-3.5 h-3.5" /> Start My Plan
            </button>
          ) : (
            <button
              onClick={resetChecklist}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-medium flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Today
            </button>
          )}
        </div>
      </div>

      {/* Diet & Workout Tips */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/50">
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-500 flex items-center gap-1.5 mb-2.5">
            <Utensils className="w-4 h-4" /> Diet & Nutrition Tips
          </h4>
          <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
            {(plan.diet_tips || []).map((tip, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/50">
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-500 flex items-center gap-1.5 mb-2.5">
            <Dumbbell className="w-4 h-4" /> Workout & Activity Tips
          </h4>
          <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
            {(plan.workout_tips || []).map((tip, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Interactive Starter Checklist */}
      {started && (
        <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                Today's Starter Checklist ({category} Plan)
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">{WEEK1_STARTER[category]}</p>
            </div>
            <span className="text-sm font-bold text-emerald-500">{progressPct}%</span>
          </div>

          <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="space-y-2 pt-1">
            {tasks.map((task, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => toggleTask(idx)}
                className="w-full text-left flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-white/70 dark:hover:bg-slate-900/60 transition"
              >
                {checked[idx] ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-400 shrink-0" />
                )}
                <span
                  className={`text-sm ${
                    checked[idx] ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {task}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}