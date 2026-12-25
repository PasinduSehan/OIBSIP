import React from "react";
import { X, Volume2, MapPin } from "lucide-react";

export default function SettingsDrawer({
  open,
  onClose,
  city,
  setCity,
  voiceEnabled,
  setVoiceEnabled,
  speechRate,
  setSpeechRate,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-xs h-full bg-slate-900 border-l border-slate-800 p-6 space-y-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold">Assistant Settings</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-400 flex items-center gap-1.5 mb-1.5">
              <MapPin className="w-3.5 h-3.5 text-cyan-400" /> Default Weather City
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Colombo"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-950 text-sm focus:ring-2 focus:ring-cyan-500 outline-none"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl border border-slate-800 bg-slate-950/60">
            <span className="text-xs font-medium flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-emerald-400" /> Spoken Replies (TTS)
            </span>
            <button
              type="button"
              onClick={() => setVoiceEnabled(!voiceEnabled)}
              className={`w-10 h-5 rounded-full transition relative ${
                voiceEnabled ? "bg-emerald-500" : "bg-slate-700"
              }`}
            >
              <span
                className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${
                  voiceEnabled ? "left-5" : "left-0.5"
                }`}
              />
            </button>
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1.5">
              <span>Speech Speed</span>
              <span className="text-emerald-400 font-bold">{speechRate.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.7"
              max="1.5"
              step="0.1"
              value={speechRate}
              onChange={(e) => setSpeechRate(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
}