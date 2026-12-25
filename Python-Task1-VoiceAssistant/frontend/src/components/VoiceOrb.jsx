import React from "react";
import { Mic, MicOff, Sparkles, Volume2 } from "lucide-react";

const STATE_CONFIG = {
  idle: {
    label: "Tap to Speak",
    ring: "border-slate-700/80",
    glow: "from-cyan-500/20 via-emerald-500/20 to-violet-500/20",
    core: "from-slate-800 to-slate-900",
    text: "text-slate-300",
    icon: Mic,
  },
  listening: {
    label: "Listening...",
    ring: "border-cyan-400",
    glow: "from-cyan-500/60 via-sky-500/40 to-blue-600/50",
    core: "from-cyan-500 to-blue-600",
    text: "text-cyan-400",
    icon: Mic,
  },
  thinking: {
    label: "Thinking...",
    ring: "border-violet-400",
    glow: "from-violet-500/60 via-fuchsia-500/40 to-indigo-600/50",
    core: "from-violet-500 to-indigo-600",
    text: "text-violet-400",
    icon: Sparkles,
  },
  speaking: {
    label: "Speaking...",
    ring: "border-emerald-400",
    glow: "from-emerald-500/60 via-teal-500/40 to-cyan-600/50",
    core: "from-emerald-500 to-teal-600",
    text: "text-emerald-400",
    icon: Volume2,
  },
  error: {
    label: "Mic Unavailable",
    ring: "border-rose-500",
    glow: "from-rose-500/40 to-red-600/30",
    core: "from-rose-600 to-red-700",
    text: "text-rose-400",
    icon: MicOff,
  },
};

export default function VoiceOrb({ state = "idle", onClick, supported = true }) {
  const cfg = STATE_CONFIG[supported ? state : "error"] || STATE_CONFIG.idle;
  const Icon = cfg.icon;
  const isActive = state === "listening" || state === "speaking" || state === "thinking";

  return (
    <div className="flex flex-col items-center justify-center py-6 select-none">
      <div className="relative flex items-center justify-center">
        {/* Expanding Ripple Rings */}
        {isActive && (
          <>
            <span className={`absolute w-40 h-40 rounded-full border-2 ${cfg.ring} animate-ripple`} />
            <span
              className={`absolute w-40 h-40 rounded-full border ${cfg.ring} animate-ripple`}
              style={{ animationDelay: "0.6s" }}
            />
          </>
        )}

        {/* Ambient Glow */}
        <div
          className={`absolute w-52 h-52 rounded-full bg-gradient-to-br ${cfg.glow} blur-2xl transition-all duration-500 ${
            isActive ? "scale-110 opacity-100" : "scale-95 opacity-60"
          }`}
        />

        {/* Interactive Core Orb */}
        <button
          type="button"
          onClick={onClick}
          disabled={!supported}
          className={`relative z-10 w-36 h-36 rounded-full bg-gradient-to-br ${cfg.core} border-2 ${cfg.ring} shadow-2xl flex items-center justify-center text-white transition-all duration-300 hover:scale-105 active:scale-95 disabled:opacity-60 ${
            isActive ? "animate-orb-pulse" : ""
          }`}
          title={cfg.label}
        >
          {/* Glossy Highlight */}
          <span className="absolute top-3 left-6 w-12 h-5 rounded-full bg-white/25 blur-sm rotate-[-25deg]" />
          <Icon className="w-12 h-12 drop-shadow-lg" />
        </button>
      </div>

      <p className={`mt-6 text-sm font-semibold tracking-wide ${cfg.text}`}>
        {cfg.label}
      </p>
    </div>
  );
}

