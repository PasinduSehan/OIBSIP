import React, { useState } from "react";
import axios from "axios";
import { ScanSearch, ShieldAlert, CheckCircle2, XCircle } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8001";

export default function StrengthAnalyzer() {
  const [input, setInput] = useState("");
  const [report, setReport] = useState(null);

  const analyze = async (val) => {
    setInput(val);
    if (!val) {
      setReport(null);
      return;
    }
    const res = await axios.post(`${API_URL}/api/analyze`, { password: val });
    setReport(res.data);
  };

  return (
    <div className="rounded-3xl border border-slate-800/80 bg-slate-900/70 backdrop-blur-xl p-6 shadow-2xl space-y-5">
      <div>
        <h2 className="text-lg font-bold flex items-center gap-2">
          <ScanSearch className="w-5 h-5 text-violet-400" /> Live Strength Analyzer
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Test any existing password to inspect its entropy, crack-time estimate, and weaknesses.
        </p>
      </div>

      <input
        type="text"
        value={input}
        onChange={(e) => analyze(e.target.value)}
        placeholder="Type or paste a password to analyze..."
        className="w-full px-4 py-3 rounded-2xl border border-slate-700 bg-slate-950 font-mono text-sm focus:ring-2 focus:ring-violet-500 outline-none"
      />

      {report && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800">
              <p className="text-[11px] text-slate-500">Strength</p>
              <p className="text-base font-bold text-violet-400">{report.label}</p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800">
              <p className="text-[11px] text-slate-500">Entropy</p>
              <p className="text-base font-bold text-cyan-400">{report.entropy_bits} bits</p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800">
              <p className="text-[11px] text-slate-500">Est. Crack Time</p>
              <p className="text-base font-bold text-emerald-400">{report.crack_time_display}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {[
              { ok: report.has_upper, label: "Uppercase" },
              { ok: report.has_lower, label: "Lowercase" },
              { ok: report.has_digit, label: "Numbers" },
              { ok: report.has_symbol, label: "Symbols" },
            ].map((c, i) => (
              <div
                key={i}
                className={`px-3 py-2 rounded-xl border flex items-center gap-1.5 ${
                  c.ok
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                    : "border-rose-500/30 bg-rose-500/10 text-rose-300"
                }`}
              >
                {c.ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                {c.label}
              </div>
            ))}
          </div>

          {report.suggestions.length > 0 && (
            <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 space-y-1.5">
              <p className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" /> Recommendations
              </p>
              <ul className="text-xs text-amber-100/90 space-y-1 list-disc list-inside">
                {report.suggestions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}