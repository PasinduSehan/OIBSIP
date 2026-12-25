import React, { useEffect, useRef } from "react";
import { ExternalLink, Trash2, Bot, User } from "lucide-react";

const INTENT_BADGE = {
  time: "bg-cyan-500/15 text-cyan-400",
  date: "bg-cyan-500/15 text-cyan-400",
  weather: "bg-sky-500/15 text-sky-400",
  wiki: "bg-amber-500/15 text-amber-400",
  calc: "bg-emerald-500/15 text-emerald-400",
  search: "bg-blue-500/15 text-blue-400",
  ai: "bg-violet-500/15 text-violet-400",
  fallback: "bg-slate-700/50 text-slate-300",
};

export default function TranscriptPanel({ messages, onClear }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="rounded-3xl border border-slate-800/80 bg-slate-900/70 backdrop-blur-xl p-5 flex flex-col h-[460px] shadow-2xl">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <h2 className="text-sm font-bold text-slate-200">Conversation History</h2>
        {messages.length > 0 && (
          <button
            onClick={onClear}
            className="text-xs text-rose-400 hover:underline flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-4 space-y-3 pr-1">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-xs text-slate-500 px-6">
            <Bot className="w-8 h-8 mb-2 text-slate-600" />
            <p>Tap the glowing orb and speak, or use a quick command to start chatting with AuraVoice.</p>
          </div>
        ) : (
          messages.map((m, i) => (
            <div
              key={i}
              className={`flex gap-2.5 ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {m.role === "bot" && (
                <div className="w-7 h-7 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-br-sm"
                    : "bg-slate-950/90 border border-slate-800 text-slate-200 rounded-bl-sm"
                }`}
              >
                <p>{m.text}</p>
                <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px]">
                  <span className="text-slate-400">{m.time}</span>
                  {m.intent && (
                    <span className={`px-2 py-0.5 rounded-full font-semibold uppercase ${INTENT_BADGE[m.intent] || INTENT_BADGE.fallback}`}>
                      {m.intent}
                    </span>
                  )}
                </div>
                {m.action_url && (
                  <a
                    href={m.action_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs text-cyan-400 hover:underline font-medium"
                  >
                    Open Result <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              {m.role === "user" && (
                <div className="w-7 h-7 rounded-xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}

