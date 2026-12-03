"use client";

import { ShieldCheck, ShieldAlert, AlertTriangle } from "lucide-react";

interface RiskMeterProps {
  score: number;
  verdict: string;
  category: string;
}

export function RiskMeter({ score, verdict, category }: RiskMeterProps) {
  const getColors = () => {
    if (score >= 70) {
      return {
        text: "text-rose-400",
        border: "border-rose-500/40",
        bg: "bg-rose-950/40",
        badge: "bg-rose-500/20 text-rose-300 border-rose-500/30",
        glow: "shadow-rose-500/15",
        icon: ShieldAlert,
      };
    }
    if (score >= 40) {
      return {
        text: "text-amber-400",
        border: "border-amber-500/40",
        bg: "bg-amber-950/40",
        badge: "bg-amber-500/20 text-amber-300 border-amber-500/30",
        glow: "shadow-amber-500/15",
        icon: AlertTriangle,
      };
    }
    return {
      text: "text-emerald-400",
      border: "border-emerald-500/40",
      bg: "bg-emerald-950/40",
      badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
      glow: "shadow-emerald-500/15",
      icon: ShieldCheck,
    };
  };

  const colors = getColors();
  const Icon = colors.icon;

  return (
    <div className={`glass-panel p-6 rounded-3xl border ${colors.border} ${colors.bg} ${colors.glow} flex flex-col items-center justify-center text-center space-y-4 shadow-xl`}>
      {/* Gauge Circular Display */}
      <div className="relative w-44 h-44 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="42"
            stroke="#1e293b"
            strokeWidth="8"
            fill="transparent"
          />
          <circle
            cx="50"
            cy="50"
            r="42"
            stroke="currentColor"
            strokeWidth="8"
            strokeDasharray={264}
            strokeDashoffset={264 - (264 * score) / 100}
            strokeLinecap="round"
            className={`${colors.text} transition-all duration-1000 ease-out`}
            fill="transparent"
          />
        </svg>

        <div className="absolute flex flex-col items-center">
          <span className={`text-4xl font-black font-mono tracking-tight ${colors.text}`}>
            {score.toFixed(1)}%
          </span>
          <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">
            Phishing Risk
          </span>
        </div>
      </div>

      {/* Verdict Header */}
      <div className="space-y-1">
        <div className="flex items-center justify-center space-x-2">
          <Icon className={`w-5 h-5 ${colors.text}`} />
          <h3 className="text-lg font-extrabold text-white">{verdict}</h3>
        </div>
        <span className={`inline-block px-3 py-1 rounded-full text-xs font-mono font-bold border ${colors.badge}`}>
          RISK LEVEL: {category}
        </span>
      </div>
    </div>
  );
}
