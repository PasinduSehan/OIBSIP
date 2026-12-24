import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Copy,
  Check,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Layers,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8001";

const LEVEL_STYLES = {
  Weak: { bar: "bg-rose-500", text: "text-rose-400", badge: "bg-rose-500/15 text-rose-400 border-rose-500/30" },
  Moderate: { bar: "bg-amber-400", text: "text-amber-400", badge: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
  Strong: { bar: "bg-emerald-500", text: "text-emerald-400", badge: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
  Uncrackable: { bar: "bg-violet-500", text: "text-violet-400", badge: "bg-violet-500/15 text-violet-400 border-violet-500/30" },
};

export default function GeneratorCard({ onGenerated }) {
  const [options, setOptions] = useState({
    length: 20,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    exclude_ambiguous: false,
    count: 1,
  });
  const [results, setResults] = useState([]);
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [loading, setLoading] = useState(false);

  const generate = async (opts = options) => {
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/api/generate`, opts);
      setResults(res.data.results);
      if (onGenerated && res.data.results.length > 0) {
        onGenerated(res.data.results[0], "Password");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const copyText = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1800);
  };

  const toggle = (key) => {
    const next = { ...options, [key]: !options[key] };
    setOptions(next);
  };

  const primary = results[0];
  const style = primary ? LEVEL_STYLES[primary.analysis.label] || LEVEL_STYLES.Strong : LEVEL_STYLES.Strong;

  return (
    <div className="rounded-3xl border border-slate-800/80 bg-slate-900/70 backdrop-blur-xl p-6 shadow-2xl space-y-6">
      {/* Primary Output Box */}
      <div className="rounded-2xl border border-slate-700/70 bg-slate-950/90 p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="font-mono text-lg sm:text-xl tracking-wide break-all text-white select-all">
            {primary ? primary.value : "Generating..."}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => generate()}
              className="p-2.5 rounded-xl border border-slate-700 hover:border-emerald-500/50 hover:bg-emerald-500/10 text-slate-300 hover:text-emerald-400 transition"
              title="Regenerate"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              onClick={() => primary && copyText(primary.value, 0)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-emerald-500/20 transition active:scale-95"
            >
              {copiedIdx === 0 ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copiedIdx === 0 ? "Copied!" : "Copy"}
            </button>
          </div>
        </div>

        {/* Strength Bar & Metrics */}
        {primary && (
          <div className="space-y-2.5">
            <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${style.bar}`}
                style={{ width: `${primary.analysis.score}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full border font-semibold ${style.badge}`}>
                  {primary.analysis.label}
                </span>
                <span className="text-slate-400">
                  Entropy: <strong className="text-cyan-400">{primary.analysis.entropy_bits} bits</strong>
                </span>
              </div>
              <span className="text-slate-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Crack time: <strong className="text-slate-200">{primary.analysis.crack_time_display}</strong>
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="space-y-5">
        <div>
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-slate-400 font-medium flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-400" /> Password Length
            </span>
            <span className="font-mono font-bold text-emerald-400 text-sm">{options.length}</span>
          </div>
          <input
            type="range"
            min="8"
            max="64"
            value={options.length}
            onChange={(e) => setOptions({ ...options, length: Number(e.target.value) })}
            className="w-full h-2 bg-slate-800 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-slate-500 mt-1">
            <span>8</span>
            <span>20</span>
            <span>32</span>
            <span>48</span>
            <span>64</span>
          </div>
        </div>

        {/* Character Toggles */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {[
            { key: "uppercase", label: "Uppercase (A-Z)" },
            { key: "lowercase", label: "Lowercase (a-z)" },
            { key: "numbers", label: "Numbers (0-9)" },
            { key: "symbols", label: "Symbols (!@#$)" },
            { key: "exclude_ambiguous", label: "No Ambiguous (0/O)" },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => toggle(item.key)}
              className={`px-3 py-2.5 rounded-xl border text-xs font-medium text-left transition ${
                options[item.key]
                  ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-300"
                  : "border-slate-800 bg-slate-950/60 text-slate-500 hover:border-slate-700"
              }`}
            >
              {item.label}
            </button>
          ))}

          {/* Batch Count */}
          <div className="px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-950/60 flex items-center justify-between">
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5" /> Batch
            </span>
            <select
              value={options.count}
              onChange={(e) => setOptions({ ...options, count: Number(e.target.value) })}
              className="bg-transparent text-xs font-bold text-cyan-400 outline-none cursor-pointer"
            >
              {[1, 3, 5, 10].map((n) => (
                <option key={n} value={n} className="bg-slate-900">
                  {n}x
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={() => generate()}
          disabled={loading}
          className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:brightness-110 text-white font-semibold text-sm shadow-lg shadow-emerald-500/20 transition active:scale-[0.99] disabled:opacity-60"
        >
          {loading ? "Generating..." : "Generate Secure Password"}
        </button>
      </div>

      {/* Batch Results */}
      {results.length > 1 && (
        <div className="space-y-2 pt-2 border-t border-slate-800">
          <p className="text-xs font-semibold text-slate-400">Batch Output ({results.length})</p>
          <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
            {results.map((r, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-950/70 border border-slate-800 text-xs"
              >
                <span className="font-mono text-slate-200 truncate">{r.value}</span>
                <button
                  onClick={() => copyText(r.value, i + 100)}
                  className="text-emerald-400 hover:underline shrink-0 font-semibold"
                >
                  {copiedIdx === i + 100 ? "Copied" : "Copy"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}