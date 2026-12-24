import React, { useState } from "react";
import { Shield, KeyRound, BookKey, ScanSearch } from "lucide-react";
import GeneratorCard from "./components/GeneratorCard";
import PassphrasePanel from "./components/PassphrasePanel";
import StrengthAnalyzer from "./components/StrengthAnalyzer";
import HistoryPanel from "./components/HistoryPanel";

export default function App() {
  const [activeTab, setActiveTab] = useState("generator");
  const [history, setHistory] = useState([]);

  const handleGenerated = (result, type) => {
    setHistory((prev) => [
      {
        value: result.value,
        type,
        entropy: result.analysis.entropy_bits,
        label: result.analysis.label,
      },
      ...prev.slice(0, 14),
    ]);
  };

  const tabs = [
    { id: "generator", label: "Password", icon: KeyRound },
    { id: "passphrase", label: "Passphrase", icon: BookKey },
    { id: "analyzer", label: "Analyzer", icon: ScanSearch },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 relative overflow-hidden">
      {/* Ambient Background Glows */}
      <div className="pointer-events-none fixed -top-32 -left-24 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-32 -right-24 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/30 shadow-lg">
              <Shield className="w-7 h-7 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Cipher<span className="text-emerald-400">Vault</span>
              </h1>
              <p className="text-xs text-slate-400">
                Cryptographically Secure Password Generator • OIBSIP Task 3
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-1.5 bg-slate-900/90 border border-slate-800 p-1.5 rounded-2xl">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                  activeTab === t.id
                    ? "bg-emerald-500 text-slate-950 shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <t.icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            ))}
          </nav>
        </header>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8">
            {activeTab === "generator" && <GeneratorCard onGenerated={handleGenerated} />}
            {activeTab === "passphrase" && <PassphrasePanel onGenerated={handleGenerated} />}
            {activeTab === "analyzer" && <StrengthAnalyzer />}
          </div>
          <div className="lg:col-span-4">
            <HistoryPanel items={history} onClear={() => setHistory([])} />
          </div>
        </div>
      </div>
    </div>
  );
}