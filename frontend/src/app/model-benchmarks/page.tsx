"use client";

import { useEffect, useState } from "react";
import { BarChart3, Award, CheckCircle2 } from "lucide-react";
import { getModelBenchmarks } from "@/lib/api";

export default function ModelBenchmarksPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    getModelBenchmarks().then((res) => setData(res));
  }, []);

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="glass-panel p-8 rounded-3xl space-y-4 border border-slate-800 bg-gradient-to-br from-slate-900/90 via-[#0f172a] to-[#131b2e]">
        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-full text-xs text-cyan-300 font-semibold">
          <BarChart3 className="w-3.5 h-3.5 text-cyan-400" />
          <span>Machine Learning Research & Benchmark Suite</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Classifier Model Performance Comparison</h1>
        <p className="text-sm text-slate-400 font-medium leading-relaxed">
          Empirical cross-validation evaluation of XGBoost, Random Forest, LightGBM, Decision Trees, and Logistic Regression on 88,647 multi-layer phishing URL samples across 10-fold CV.
        </p>
      </div>

      {data && (
        <div className="space-y-6">
          {/* Best Model Winner Highlight Card */}
          <div className="glass-panel-glow p-6 rounded-3xl border border-cyan-500/30 bg-[#131b2e] flex items-center justify-between shadow-xl">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-cyan-500/10 rounded-2xl text-cyan-400 border border-cyan-500/30">
                <Award className="w-8 h-8" />
              </div>
              <div>
                <span className="text-xs font-mono text-cyan-400 uppercase font-bold tracking-wider">Optimal Classifier Selected</span>
                <h3 className="text-xl font-extrabold text-white">{data.primary_model}</h3>
                <p className="text-xs text-slate-400 font-medium">Chosen based on balanced F1-score (0.984) and ROC-AUC (0.992).</p>
              </div>
            </div>

            <div className="flex items-center space-x-6 text-right font-mono">
              <div>
                <span className="text-[10px] text-slate-500 block font-medium">Dataset Size</span>
                <span className="text-sm font-bold text-white">{data.dataset_size.toLocaleString()} URLs</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block font-medium">Features Extracted</span>
                <span className="text-sm font-bold text-cyan-400">{data.features_count} Signals</span>
              </div>
            </div>
          </div>

          {/* Metrics Comparison Table */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white">Model Evaluation Matrix</h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-[11px] font-mono text-slate-400 uppercase bg-slate-900/80 border-b border-slate-800">
                  <tr>
                    <th className="p-3">Model Architecture</th>
                    <th className="p-3">Accuracy</th>
                    <th className="p-3">Precision</th>
                    <th className="p-3">Recall</th>
                    <th className="p-3">F1-Score</th>
                    <th className="p-3">ROC-AUC</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
                  {Object.entries(data.models).map(([modelName, metrics]: [string, any], idx: number) => (
                    <tr key={idx} className={metrics.is_best ? "bg-cyan-950/20 font-bold" : "hover:bg-slate-900/40"}>
                      <td className="p-3 text-white flex items-center space-x-2">
                        {metrics.is_best && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                        <span className="font-sans font-bold">{modelName}</span>
                      </td>
                      <td className="p-3">{(metrics.accuracy * 100).toFixed(1)}%</td>
                      <td className="p-3">{(metrics.precision * 100).toFixed(1)}%</td>
                      <td className="p-3">{(metrics.recall * 100).toFixed(1)}%</td>
                      <td className="p-3 text-cyan-400 font-bold">{(metrics.f1_score * 100).toFixed(1)}%</td>
                      <td className="p-3 text-emerald-400 font-bold">{(metrics.roc_auc * 100).toFixed(1)}%</td>
                      <td className="p-3">
                        {metrics.is_best ? (
                          <span className="px-2.5 py-1 bg-emerald-950/60 text-emerald-300 border border-emerald-500/30 rounded-full text-[10px] font-bold">
                            Selected Engine
                          </span>
                        ) : (
                          <span className="text-slate-500 text-[10px] font-medium">Evaluated</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
