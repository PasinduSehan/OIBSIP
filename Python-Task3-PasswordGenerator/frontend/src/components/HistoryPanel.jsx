import React, { useState } from "react";
import { History, Copy, Check, Trash2 } from "lucide-react";

export default function HistoryPanel({ items, onClear }) {
  const [copiedIdx, setCopiedIdx] = useState(null);

  const copy = (val, i) => {
    navigator.clipboard.writeText(val);
    setCopiedIdx(i);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  return (
    <div className="rounded-3xl border border-slate-800/80 bg-slate-900/70 backdrop-blur-xl p-6 shadow-2xl space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold flex items-center gap-2">
          <History className="w-4 h-4 text-emerald-400" /> Recent Generated ({items.length})
        </h3>
        {items.length > 0 && (
          <button
            onClick={onClear}
            className="text-xs text-rose-400 hover:underline flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-slate-500 text-center py-6">
          Generated passwords will appear here (stored locally in your browser only).
        </p>
      ) : (
        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl border border-slate-800 bg-slate-950/80 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="font-mono text-xs text-slate-100 truncate">{item.value}</p>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  {item.type} • {item.entropy} bits • {item.label}
                </p>
              </div>
              <button
                onClick={() => copy(item.value, idx)}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-emerald-400 shrink-0"
                title="Copy"
              >
                {copiedIdx === idx ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}