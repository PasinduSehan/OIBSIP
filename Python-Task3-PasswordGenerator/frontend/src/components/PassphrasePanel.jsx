import React, { useState } from "react";
import axios from "axios";
import { BookKey, Copy, Check, RefreshCw } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8001";

export default function PassphrasePanel({ onGenerated }) {
  const [opts, setOpts] = useState({
    words: 4,
    separator: "-",
    capitalize: true,
    include_number: true,
  });
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    const res = await axios.post(`${API_URL}/api/passphrase`, opts);
    setResult(res.data);
    if (onGenerated) onGenerated(res.data, "Passphrase");
  };

  const copy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="rounded-3xl border border-slate-800/80 bg-slate-900/70 backdrop-blur-xl p-6 shadow-2xl space-y-5">
      <div>
        <h2 className="text-lg font-bold flex items-center gap-2">
          <BookKey className="w-5 h-5 text-cyan-400" /> Memorable Passphrase Generator
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Generate Diceware-style word combinations that are easy to remember and hard to crack.
        </p>
      </div>

      {result && (
        <div className="rounded-2xl border border-cyan-500/30 bg-slate-950/90 p-4 flex items-center justify-between gap-3">
          <div>
            <p className="font-mono text-lg text-cyan-300 break-all">{result.value}</p>
            <p className="text-xs text-slate-400 mt-1">
              Entropy: <strong className="text-emerald-400">{result.analysis.entropy_bits} bits</strong> •
              Crack time: <strong className="text-slate-200">{result.analysis.crack_time_display}</strong>
            </p>
          </div>
          <button
            onClick={copy}
            className="px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-slate-950 text-xs font-bold flex items-center gap-1.5 shrink-0"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-slate-400 flex justify-between mb-1">
            <span>Word Count</span>
            <span className="text-cyan-400 font-bold">{opts.words}</span>
          </label>
          <input
            type="range"
            min="3"
            max="8"
            value={opts.words}
            onChange={(e) => setOpts({ ...opts, words: Number(e.target.value) })}
            className="w-full h-2 bg-slate-800 rounded-lg cursor-pointer"
          />
        </div>
        <div>
          <label className="text-xs text-slate-400 block mb-1">Separator</label>
          <select
            value={opts.separator}
            onChange={(e) => setOpts({ ...opts, separator: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-700 bg-slate-950 text-sm outline-none"
          >
            <option value="-">Hyphen ( - )</option>
            <option value="_">Underscore ( _ )</option>
            <option value=".">Dot ( . )</option>
            <option value=" ">Space</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => setOpts({ ...opts, capitalize: !opts.capitalize })}
          className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition ${
            opts.capitalize
              ? "border-cyan-500/50 bg-cyan-500/10 text-cyan-300"
              : "border-slate-800 text-slate-500"
          }`}
        >
          Capitalize Words
        </button>
        <button
          type="button"
          onClick={() => setOpts({ ...opts, include_number: !opts.include_number })}
          className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition ${
            opts.include_number
              ? "border-cyan-500/50 bg-cyan-500/10 text-cyan-300"
              : "border-slate-800 text-slate-500"
          }`}
        >
          Append Random Number
        </button>
      </div>

      <button
        onClick={generate}
        className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-500 hover:brightness-110 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 transition"
      >
        <RefreshCw className="w-4 h-4" /> Generate Passphrase
      </button>
    </div>
  );
}