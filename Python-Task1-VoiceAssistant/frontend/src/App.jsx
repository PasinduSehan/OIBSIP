import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import {
  AudioWaveform,
  Settings,
  Send,
  Plus,
  MessageSquare,
  Trash2,
  PanelLeft,
} from "lucide-react";
import VoiceOrb from "./components/VoiceOrb";
import TranscriptPanel from "./components/TranscriptPanel";
import QuickCommands from "./components/QuickCommands";
import SettingsDrawer from "./components/SettingsDrawer";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8002";
const STORAGE_KEY = "auravoice_sessions_v1";

function loadSessions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [orbState, setOrbState] = useState("idle");
  const [sessions, setSessions] = useState(() => loadSessions());
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [textInput, setTextInput] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [city, setCity] = useState("Colombo");
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [speechRate, setSpeechRate] = useState(1.0);

  const recognitionRef = useRef(null);
  const SpeechRecognition =
    typeof window !== "undefined" &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    } catch {
      // ignore storage errors
    }
  }, [sessions]);

  const startNewChat = () => {
    setActiveSessionId(null);
    setMessages([]);
    setOrbState("idle");
  };

  const openSession = (session) => {
    setActiveSessionId(session.id);
    setMessages(session.messages || []);
    setOrbState("idle");
  };

  const deleteSession = (e, id) => {
    e.stopPropagation();
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (activeSessionId === id) {
      startNewChat();
    }
  };

  const persistMessages = (nextMessages, firstUserText) => {
    if (activeSessionId) {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSessionId ? { ...s, messages: nextMessages } : s
        )
      );
    } else {
      const newId = Date.now().toString();
      const title =
        (firstUserText || "New Chat").slice(0, 32) +
        ((firstUserText || "").length > 32 ? "..." : "");
      setActiveSessionId(newId);
      setSessions((prev) => [
        { id: newId, title, messages: nextMessages, createdAt: new Date().toISOString() },
        ...prev,
      ]);
    }
  };

  const speak = (text) => {
    if (!voiceEnabled || typeof window === "undefined" || !window.speechSynthesis) {
      setOrbState("idle");
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = speechRate;
    utter.lang = "en-US";
    utter.onstart = () => setOrbState("speaking");
    utter.onend = () => setOrbState("idle");
    utter.onerror = () => setOrbState("idle");
    window.speechSynthesis.speak(utter);
  };

  const sendCommand = async (rawText) => {
    const text = rawText.trim();
    if (!text) return;

    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const historyPayload = messages.slice(-6).map((m) => ({ role: m.role, text: m.text }));
    const withUser = [...messages, { role: "user", text, time }];
    setMessages(withUser);
    persistMessages(withUser, text);
    setTextInput("");
    setOrbState("thinking");

    try {
      const res = await axios.post(`${API_URL}/api/command`, {
        text,
        city,
        history: historyPayload,
      });
      const { reply, intent, action_url } = res.data;
      const withBot = [
        ...withUser,
        {
          role: "bot",
          text: reply,
          intent,
          action_url,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ];
      setMessages(withBot);
      persistMessages(withBot, text);
      speak(reply);
    } catch {
      const fallback = "Sorry, I couldn't connect to the AuraVoice backend server.";
      const withErr = [
        ...withUser,
        { role: "bot", text: fallback, intent: "fallback", time },
      ];
      setMessages(withErr);
      persistMessages(withErr, text);
      setOrbState("idle");
    }
  };

  const handleOrbClick = () => {
    if (orbState === "listening") {
      recognitionRef.current?.stop();
      setOrbState("idle");
      return;
    }
    if (orbState === "speaking") {
      window.speechSynthesis?.cancel();
      setOrbState("idle");
      return;
    }
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setOrbState("listening");
    recognition.onresult = (e) => {
      const spoken = e.results[0][0].transcript;
      sendCommand(spoken);
    };
    recognition.onerror = () => setOrbState("idle");
    recognition.onend = () => {
      setOrbState((curr) => (curr === "listening" ? "idle" : curr));
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleTextSubmit = (e) => {
    e.preventDefault();
    sendCommand(textInput);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex relative overflow-hidden">
      {/* Ambient Background Glows */}
      <div className="pointer-events-none fixed -top-32 -left-24 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-32 -right-24 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl" />

      {/* Gemini-Style History Sidebar */}
      {sidebarOpen && (
        <aside className="relative z-20 hidden md:flex flex-col w-64 border-r border-slate-800/80 bg-slate-950/90 backdrop-blur-xl p-3 shrink-0">
          <button
            onClick={startNewChat}
            className="w-full mb-4 px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold flex items-center gap-2 transition"
          >
            <Plus className="w-4 h-4 text-cyan-400" /> New Chat
          </button>

          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 px-2 mb-2">
            Recent Chats
          </p>

          <div className="flex-1 overflow-y-auto space-y-1 pr-1">
            {sessions.length === 0 ? (
              <p className="text-xs text-slate-500 px-2 py-4">No saved chats yet.</p>
            ) : (
              sessions.map((s) => (
                <div
                  key={s.id}
                  onClick={() => openSession(s)}
                  className={`group flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl cursor-pointer text-xs transition ${
                    activeSessionId === s.id
                      ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                      : "text-slate-300 hover:bg-slate-900 border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <MessageSquare className="w-3.5 h-3.5 shrink-0 opacity-70" />
                    <span className="truncate">{s.title}</span>
                  </div>
                  <button
                    onClick={(e) => deleteSession(e, s.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-rose-400 transition"
                    title="Delete chat"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>
      )}

      {/* Main Content */}
      <div className="relative z-10 flex-1 max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="hidden md:flex p-2 rounded-xl border border-slate-800 bg-slate-900/80 hover:border-cyan-500/40 text-slate-300 transition"
              title="Toggle History Sidebar"
            >
              <PanelLeft className="w-4 h-4" />
            </button>
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 border border-cyan-500/30 shadow-lg">
              <AudioWaveform className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                Aura<span className="text-cyan-400">Voice</span> AI
              </h1>
              <p className="text-xs text-slate-400">
                Smart Voice Assistant • OIBSIP Python Task 1
              </p>
            </div>
          </div>

          <button
            onClick={() => setSettingsOpen(true)}
            className="p-2.5 rounded-xl border border-slate-800 bg-slate-900/80 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400 transition"
            title="Settings"
          >
            <Settings className="w-5 h-5" />
          </button>
        </header>

        {/* Main Grid */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Left: Voice Orb + Input + Quick Commands */}
          <div className="lg:col-span-6 rounded-3xl border border-slate-800/80 bg-slate-900/70 backdrop-blur-xl p-6 shadow-2xl space-y-6">
            <VoiceOrb
              state={orbState}
              onClick={handleOrbClick}
              supported={Boolean(SpeechRecognition)}
            />

            <form onSubmit={handleTextSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Or type a command here..."
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-950 text-sm focus:ring-2 focus:ring-cyan-500 outline-none"
              />
              <button
                type="submit"
                disabled={!textInput.trim()}
                className="p-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:brightness-110 text-slate-950 disabled:opacity-50 transition"
                title="Send"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <QuickCommands onSelect={sendCommand} />
          </div>

          {/* Right: Transcript */}
          <div className="lg:col-span-6">
            <TranscriptPanel messages={messages} onClear={startNewChat} />
          </div>
        </div>
      </div>

      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        city={city}
        setCity={setCity}
        voiceEnabled={voiceEnabled}
        setVoiceEnabled={setVoiceEnabled}
        speechRate={speechRate}
        setSpeechRate={setSpeechRate}
      />
    </div>
  );
}