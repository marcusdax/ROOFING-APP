import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Import tab components
import ReconTab from './tabs/ReconTab';
import MeasureTab from './tabs/MeasureTab';
import EstimateTab from './tabs/EstimateTab';
import ProbateTab from './tabs/ProbateTab';
import PropertyTab from './tabs/PropertyTab';
import ContractorTab from './tabs/ContractorTab';
import ProspectTab from './tabs/ProspectTab';
import SparkTab from './tabs/SparkTab';
import FlywheelTab from './tabs/FlywheelTab';
import IntelTab from './tabs/IntelTab';

// Export utility for other files
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Navigation data
const NAV = [
  { id: "recon", icon: "🛰️", label: "Recon", desc: "Storm Intelligence" },
  { id: "measure", icon: "📐", label: "Measure", desc: "Property Assessment" },
  { id: "estimate", icon: "📋", label: "Estimate", desc: "Xactimate Engine" },
  { id: "probate", icon: "⚖️", label: "Probate", desc: "Estate Administration" },
  { id: "property", icon: "🏢", label: "Property", desc: "Intelligence & AVM" },
  { id: "contractor", icon: "👷", label: "Contractor", desc: "Performance & Scheduling" },
  { id: "prospect", icon: "🎯", label: "Prospect", desc: "Lead Engine" },
  { id: "spark", icon: "⚡", label: "Spark", desc: "Gig Economy" },
  { id: "flywheel", icon: "🔄", label: "Flywheel", desc: "Data Ecosystem" },
  { id: "intel", icon: "🧠", label: "Intelligence", desc: "Command Center" },
];

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================

export default function App() {
  const [tab, setTab] = useState("recon");

  useEffect(() => {
    document.title = "NEXUS OS · ATLAS-HELIOS";
  }, []);

  const renderTab = () => {
    switch (tab) {
      case "recon": return <ReconTab />;
      case "measure": return <MeasureTab />;
      case "estimate": return <EstimateTab />;
      case "probate": return <ProbateTab />;
      case "property": return <PropertyTab />;
      case "contractor": return <ContractorTab />;
      case "prospect": return <ProspectTab />;
      case "spark": return <SparkTab />;
      case "flywheel": return <FlywheelTab />;
      case "intel": return <IntelTab />;
      default: return <ReconTab />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-200 font-sans">
      {/* TOP BAR */}
      <header className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur-xl border-b border-slate-800/50">
        <div className="px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-lg font-black text-white shadow-lg shadow-cyan-500/25">
              N
            </div>
            <div>
              <span className="font-bold text-sm tracking-wider bg-gradient-to-r from-cyan-400 to-amber-400 bg-clip-text text-transparent">
                NEXUS OS
              </span>
              <span className="text-slate-600 mx-2">·</span>
              <span className="text-xs text-slate-500">ATLAS-HELIOS</span>
            </div>
          </div>

          <nav className="flex gap-1">
            {NAV.map(n => (
              <button
                key={n.id}
                onClick={() => setTab(n.id)}
                className={cn(
                  "px-3 py-2 rounded-lg text-xs font-medium transition-all flex flex-col items-center gap-0.5 min-w-[70px]",
                  tab === n.id
                    ? "bg-gradient-to-b from-cyan-500/20 to-blue-500/10 text-cyan-400 border border-cyan-500/30"
                    : "text-slate-500 hover:text-slate-300 hover:bg-slate-800/50"
                )}
              >
                <span className="text-lg">{n.icon}</span>
                <span>{n.label}</span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
              <span className="text-xs text-slate-500">LIVE · TX-7 ACTIVE</span>
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-blue-500 flex items-center justify-center text-sm font-bold text-white">
              AD
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="p-6 max-w-[1600px] mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderTab()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* BOTTOM STATUS BAR */}
      <footer className="fixed bottom-0 left-0 right-0 bg-slate-950/95 backdrop-blur-xl border-t border-slate-800/50 px-6 py-2">
        <div className="flex items-center justify-between text-xs">
          <div className="flex gap-6 text-slate-500">
            <span>🛰️ TX-7 ACTIVE · 2.5" HAIL CONFIRMED</span>
            <span>🎯 47 HIGH-PROB LEADS</span>
            <span>⚡ 3 OPEN CITIZEN MISSIONS</span>
            <span>🤖 NEXUS MIND: 96.2% ACCURACY</span>
          </div>
          <div className="flex gap-4 items-center text-slate-600">
            <span>WebSocket: <span className="text-green-400">LIVE</span></span>
            <span>API: <span className="text-green-400">HEALTHY</span></span>
            <span>NEXUS OS · ATLAS-HELIOS · v2.4.1</span>
          </div>
        </div>
      </footer>

      {/* Spacer for fixed footer */}
      <div className="h-10" />
    </div>
  );
}
