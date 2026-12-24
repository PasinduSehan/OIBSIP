import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Sparkles, Minimize2 } from 'lucide-react';
import api from '../api/client';

function Robot3DAvatar({ size = 64 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-[0_10px_18px_rgba(16,185,129,0.45)]"
    >
      <defs>
        <radialGradient id="headGrad" cx="35%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#94a3b8" />
        </radialGradient>
        <linearGradient id="visorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
        <radialGradient id="eyeGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#5eead4" />
          <stop offset="70%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#059669" />
        </radialGradient>
        <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#0d9488" />
        </linearGradient>
      </defs>

      {/* Antenna */}
      <rect x="57" y="14" width="6" height="16" rx="3" fill="#94a3b8" />
      <circle cx="60" cy="12" r="7" fill="url(#accentGrad)">
        <animate attributeName="opacity" values="1;0.55;1" dur="2s" repeatCount="indefinite" />
      </circle>
      <circle cx="58" cy="10" r="2.2" fill="#ffffff" opacity="0.85" />

      {/* Left & Right Ear Pods */}
      <rect x="14" y="47" width="12" height="24" rx="6" fill="url(#accentGrad)" />
      <rect x="94" y="47" width="12" height="24" rx="6" fill="url(#accentGrad)" />

      {/* 3D Robot Head */}
      <rect x="23" y="28" width="74" height="58" rx="26" fill="url(#headGrad)" />
      {/* Glossy Top Highlight */}
      <ellipse cx="48" cy="36" rx="18" ry="6" fill="#ffffff" opacity="0.7" />

      {/* Glass Visor */}
      <rect x="33" y="43" width="54" height="30" rx="14" fill="url(#visorGrad)" stroke="#334155" strokeWidth="1.5" />

      {/* Glowing Animated Eyes */}
      <ellipse cx="47" cy="58" rx="6.5" ry="7.5" fill="url(#eyeGlow)">
        <animate attributeName="ry" values="7.5;7.5;1;7.5;7.5" dur="4s" repeatCount="indefinite" />
      </ellipse>
      <ellipse cx="73" cy="58" rx="6.5" ry="7.5" fill="url(#eyeGlow)">
        <animate attributeName="ry" values="7.5;7.5;1;7.5;7.5" dur="4s" repeatCount="indefinite" />
      </ellipse>
      {/* Eye Specular Dots */}
      <circle cx="45" cy="55" r="2" fill="#ffffff" opacity="0.9" />
      <circle cx="71" cy="55" r="2" fill="#ffffff" opacity="0.9" />

      {/* Cute Smile Line */}
      <path d="M54 67 Q60 71 66 67" stroke="#5eead4" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.85" />

      {/* Floating Body Base */}
      <path d="M40 90 Q60 100 80 90 L76 104 Q60 112 44 104 Z" fill="url(#headGrad)" />
      <circle cx="60" cy="98" r="4" fill="url(#accentGrad)" />
    </svg>
  );
}

export default function FloatingAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: "Hey! I'm your Smart BMI AI Coach. Ask me about your diet, calories, workouts, or daily hydration!",
    },
  ]);

  const endRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const quickPrompts = [
    'What diet should I follow?',
    'Suggest a workout plan',
    'How much water should I drink?',
  ];

  const sendMessage = async (textToSend) => {
    const text = (textToSend ?? input).trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text }]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/api/assistant/chat', { message: text });
      setMessages((prev) => [...prev, { role: 'bot', text: res.data.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'bot', text: 'Sorry, I could not reach the assistant right now.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {/* Chat Popup Window */}
      {isOpen && (
        <div className="w-[340px] sm:w-[390px] h-[500px] rounded-3xl border border-emerald-500/30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl shadow-2xl shadow-emerald-500/15 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center">
                <Robot3DAvatar size={34} />
              </div>
              <div>
                <p className="text-sm font-bold flex items-center gap-1">
                  Smart AI Coach <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                </p>
                <p className="text-[11px] text-emerald-100 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                  Online • Context-Aware
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-xl hover:bg-white/20 transition"
              title="Minimize chat"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'ml-auto bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-br-sm shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-sm'
                }`}
              >
                {m.text}
              </div>
            ))}

            {loading && (
              <div className="max-w-[60%] px-3.5 py-2.5 rounded-2xl rounded-bl-sm bg-slate-100 dark:bg-slate-800 text-xs text-slate-500 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:300ms]" />
                Thinking...
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Prompt Chips */}
          {messages.length <= 2 && (
            <div className="px-3 pb-2 flex flex-wrap gap-1.5">
              {quickPrompts.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => sendMessage(p)}
                  className="text-[11px] px-2.5 py-1 rounded-full border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 transition"
                >
                  {p}
                </button>
              ))}
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask your health coach..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white disabled:opacity-50 transition shadow-md shadow-emerald-500/20"
              title="Send"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* 3D Floating Robot Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group relative flex flex-col items-center focus:outline-none"
        title={isOpen ? 'Close AI Coach' : 'Chat with AI Coach'}
      >
        {isOpen ? (
          <div className="w-14 h-14 rounded-full bg-slate-800 dark:bg-slate-700 text-white flex items-center justify-center shadow-xl hover:scale-105 transition">
            <X className="w-6 h-6" />
          </div>
        ) : (
          <div className="animate-float-slow relative hover:scale-110 transition-transform duration-300">
            <span className="absolute -inset-2 rounded-full bg-emerald-400/25 blur-xl group-hover:bg-emerald-400/40 transition" />
            <Robot3DAvatar size={74} />
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-10 h-2 rounded-full bg-black/30 blur-sm" />
          </div>
        )}
      </button>
    </div>
  );
}