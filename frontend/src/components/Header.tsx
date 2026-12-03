"use client";

import { Activity, ShieldCheck, Zap } from "lucide-react";

export function Header() {
  return (
    <header className="h-16 border-b border-slate-800/80 bg-[#0b0f19]/80 backdrop-blur-xl px-8 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center space-x-3">
        <span className="text-xs font-mono font-bold tracking-wider text-slate-300 uppercase">
          INTELLIPHISH DEFENSE SYSTEM
        </span>
        <span className="text-slate-700">|</span>
        <span className="text-xs text-slate-400 font-medium">Explainable Multi-Layer AI Engine</span>
      </div>

      <div className="flex items-center space-x-4">
        {/* API Status Badge */}
        <div className="flex items-center space-x-2 px-3 py-1.5 bg-cyan-950/40 border border-cyan-500/30 rounded-full text-xs text-cyan-300 font-mono font-medium">
          <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span>API: ONLINE</span>
        </div>

        {/* Credential Guard Active Badge */}
        <div className="flex items-center space-x-2 px-3 py-1.5 bg-emerald-950/40 border border-emerald-500/30 rounded-full text-xs text-emerald-300 font-mono font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Credential Guard Active</span>
        </div>
      </div>
    </header>
  );
}
