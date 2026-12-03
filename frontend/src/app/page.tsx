"use client";

import { useState } from "react";
import { Search, Sparkles, RefreshCw, ArrowRight } from "lucide-react";
import { RiskMeter } from "@/components/RiskMeter";
import { ShapExplainer } from "@/components/ShapExplainer";
import { FeatureTable } from "@/components/FeatureTable";
import { analyzeUrl } from "@/lib/api";

export default function DashboardPage() {
  const [url, setUrl] = useState<string>("http://paypal-security-update-checkpoint.xyz");
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<any>(null);

  const sampleUrls = [
    { label: "Fake PayPal Phish", url: "http://paypal-security-update-checkpoint.xyz" },
    { label: "Amazon Homograph Spoof", url: "http://arnazon-prime-renew.top" },
    { label: "Legitimate Google", url: "https://google.com" },
    { label: "Legitimate GitHub", url: "https://github.com/trending" },
  ];

  const handleAnalyze = async (targetUrl?: string) => {
    const inputUrl = targetUrl || url;
    if (!inputUrl) return;

    setLoading(true);
    try {
      const res = await analyzeUrl(inputUrl);
      setData(res);
    } catch (err) {
      console.error("Analysis Failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Top Banner Card */}
      <div className="glass-panel p-8 rounded-3xl space-y-4 border border-slate-800 bg-gradient-to-br from-slate-900/90 via-[#0f172a] to-[#131b2e]">
        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-full text-xs text-cyan-300 font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>Multi-Layer AI Phishing Defense Platform</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          Advanced Phishing Detection System using Artificial Intelligence
        </h1>
        <p className="text-sm text-slate-400 font-medium max-w-2xl leading-relaxed">
          IntelliPhish analyzes 30+ features across URL strings, domain reputation, SSL validation, HTML DOM structure, and form actions to detect zero-day phishing websites with SHAP explainability.
        </p>

        {/* URL Input Form */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <div className="relative flex-1 w-full">
            <Search className="w-5 h-5 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
              placeholder="Paste suspicious website URL (e.g., http://paypal-verify-update.xyz)"
              className="w-full pl-12 pr-4 py-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono shadow-inner transition-all"
            />
          </div>
          <button
            onClick={() => handleAnalyze()}
            disabled={loading}
            className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-extrabold text-xs rounded-2xl shadow-lg shadow-cyan-500/20 hover:brightness-110 transition-all flex items-center justify-center space-x-2 shrink-0 cursor-pointer"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Scanning...</span>
              </>
            ) : (
              <>
                <span>Run AI Analysis</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {/* Sample Try Links */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-slate-500 font-semibold">Try Sample URLs:</span>
          {sampleUrls.map((sample, idx) => (
            <button
              key={idx}
              onClick={() => {
                setUrl(sample.url);
                handleAnalyze(sample.url);
              }}
              className="px-3 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl text-[11px] font-mono transition-all cursor-pointer"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      {/* Analysis Results Display */}
      {data && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-1">
              <RiskMeter
                score={data.risk_score}
                verdict={data.verdict}
                category={data.risk_category}
              />
            </div>
            <div className="lg:col-span-2">
              <ShapExplainer
                contributions={data.shap_contributions}
                explanations={data.explanations}
              />
            </div>
          </div>

          <FeatureTable features={data.raw_features} />
        </div>
      )}
    </div>
  );
}
