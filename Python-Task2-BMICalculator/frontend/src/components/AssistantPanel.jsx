import React, { useState } from 'react';
import { Send, Bot } from 'lucide-react';
import api from '../api/client';

export default function AssistantPanel() {
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Ask me about your diet, calories, workout plan, or daily hydration target!' },
  ]);
  const [input, setInput] = useState('');

  const send = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const text = input.trim();
    setMessages((m) => [...m, { role: 'user', text }]);
    setInput('');
    const res = await api.post('/api/assistant/chat', { message: text });
    setMessages((m) => [...m, { role: 'bot', text: res.data.reply }]);
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col h-[500px]">
      <h3 className="text-lg font-semibold flex items-center gap-2 mb-3">
        <Bot className="w-5 h-5 text-emerald-500" /> Smart Health Assistant
      </h3>
      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm ${
              m.role === 'user'
                ? 'ml-auto bg-emerald-500 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
            }`}
          >
            {m.text}
          </div>
        ))}
      </div>
      <form onSubmit={send} className="mt-3 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. What diet should I follow?"
          className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
        />
        <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600">
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}