"use client";

import { Cpu, CheckCircle2, AlertOctagon } from "lucide-react";

interface ShapContribution {
  feature: string;
  impact: number;
  category: string;
}

interface ShapExplainerProps {
  contributions: ShapContribution[];
  explanations: string[];
}

export function ShapExplainer({ contributions, explanations }: ShapExplainerProps) {
  const maxImpact = Math.max(...contributions.map((c) => Math.abs(c.impact)), 1);

  return (
    <div className="glass-panel p-6 rounded-3xl space-y-6 border border-slate-800">
      {/* Title Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-cyan-500/10 border border-cyan-500/30 rounded-xl text-cyan-400">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Explainable AI (SHAP Feature Attribution)</h3>
            <p className="text-xs text-slate-400 font-medium">Mathematical impact score (% contribution) toward the final risk prediction.</p>
          </div>
        </div>
        <span className="text-[11px] px-2.5 py-1 bg-slate-800 text-cyan-400 rounded-full font-mono font-semibold border border-slate-700">
          SHAP v0.42
        </span>
      </div>

      {/* Feature Attribution Bar Chart */}
      <div className="space-y-3">
        {contributions.map((c, idx) => {
          const widthPercent = Math.min((Math.abs(c.impact) / maxImpact) * 100, 100);
          const isHighRisk = c.impact > 10;
          return (
            <div key={idx} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-300 font-semibold">{c.feature}</span>
                <span className={`font-bold ${isHighRisk ? "text-rose-400" : "text-cyan-400"}`}>
                  +{c.impact.toFixed(1)}%
                </span>
              </div>
              <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800/80">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${
                    isHighRisk
                      ? "bg-gradient-to-r from-rose-500 to-amber-500"
                      : "bg-gradient-to-r from-cyan-500 to-emerald-500"
                  }`}
                  style={{ width: `${widthPercent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Natural Explanations */}
      <div className="space-y-2 pt-2 border-t border-slate-800/80">
        <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
          <AlertOctagon className="w-3.5 h-3.5 text-cyan-400" />
          <span>Detailed Threat Analysis Reasons</span>
        </h4>
        <div className="space-y-2">
          {explanations.map((reason, idx) => (
            <div key={idx} className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 flex items-start space-x-2.5 text-xs text-slate-300 leading-relaxed font-medium">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>{reason}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
