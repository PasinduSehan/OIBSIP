import React from "react";
import { Clock, CloudSun, Calendar } from "lucide-react";

const COMMANDS = [
  { label: "Current Time", text: "What time is it?", icon: Clock },
  { label: "Today's Date", text: "What is today's date?", icon: Calendar },
  { label: "Colombo Weather", text: "Weather in Colombo", icon: CloudSun },
];

export default function QuickCommands({ onSelect }) {
  return (
    <div className="space-y-2.5">
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
        Quick Commands
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {COMMANDS.map((cmd, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onSelect(cmd.text)}
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-slate-800 bg-slate-900/70 hover:border-cyan-500/40 hover:bg-cyan-500/10 text-xs font-medium text-slate-300 hover:text-cyan-300 transition text-left"
          >
            <cmd.icon className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="truncate">{cmd.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}