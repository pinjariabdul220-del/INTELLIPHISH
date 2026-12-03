"use client";

import React, { useState, useEffect, Fragment } from "react";
import { 
  History, 
  Search, 
  RefreshCw, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  Zap, 
  Clock, 
  Database, 
  ExternalLink, 
  Filter,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Info
} from "lucide-react";
import { getScanHistory, getScanStats } from "@/lib/api";

export default function ScanHistoryPage() {
  const [loading, setLoading] = useState<boolean>(true);
  const [stats, setStats] = useState<any>(null);
  const [scans, setScans] = useState<any[]>([]);
  const [domainFilter, setDomainFilter] = useState<string>("");
  const [verdictFilter, setVerdictFilter] = useState<string>("ALL");
  const [riskCategoryFilter, setRiskCategoryFilter] = useState<string>("ALL");
  const [expandedScanId, setExpandedScanId] = useState<number | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const statsRes = await getScanStats();
      setStats(statsRes);

      const historyRes = await getScanHistory({
        domain: domainFilter || undefined,
        verdict: verdictFilter !== "ALL" ? verdictFilter : undefined,
        risk_category: riskCategoryFilter !== "ALL" ? riskCategoryFilter : undefined,
      });
      setScans(historyRes.scans || []);
    } catch (err) {
      console.error("Failed to load scan history", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [verdictFilter, riskCategoryFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData();
  };

  const getVerdictBadge = (verdict: string) => {
    if (verdict === "Phishing Website") {
      return (
        <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 bg-rose-500/10 border border-rose-500/30 rounded-full text-xs font-semibold text-rose-400">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Phishing</span>
        </span>
      );
    } else if (verdict === "Suspicious Website") {
      return (
        <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full text-xs font-semibold text-amber-400">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Suspicious</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-full text-xs font-semibold text-emerald-400">
        <ShieldCheck className="w-3.5 h-3.5" />
        <span>Legitimate</span>
      </span>
    );
  };

  const getRiskCategoryBadge = (cat: string, score: number) => {
    let colorClass = "bg-emerald-950 text-emerald-400 border-emerald-500/30";
    if (cat === "CRITICAL" || score >= 90) {
      colorClass = "bg-rose-950 text-rose-400 border-rose-500/30";
    } else if (cat === "HIGH" || score >= 70) {
      colorClass = "bg-orange-950 text-orange-400 border-orange-500/30";
    } else if (cat === "MEDIUM" || score >= 40) {
      colorClass = "bg-amber-950 text-amber-400 border-amber-500/30";
    }

    return (
      <span className={`px-2 py-0.5 text-[11px] font-mono font-semibold rounded-md border ${colorClass}`}>
        {score.toFixed(1)}% ({cat || "SAFE"})
      </span>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="glass-panel p-8 rounded-3xl relative overflow-hidden border border-cyan-500/20">
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-cyan-950/80 border border-cyan-500/30 rounded-full text-xs text-cyan-400 font-mono">
              <History className="w-3.5 h-3.5" />
              <span>Enterprise Incident & Scan Logs</span>
            </div>
            <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight">
              Scan History & Threat Analytics
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed max-w-2xl">
              Audit log of all scanned URLs, ML model risk scores, background threat intel lookup matches, and aggregate cache performance.
            </p>
          </div>

          <button
            onClick={fetchData}
            disabled={loading}
            className="px-5 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-700/80 rounded-2xl text-sm font-semibold text-cyan-400 hover:text-cyan-300 transition-all flex items-center space-x-2 shrink-0 self-start md:self-auto"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh Logs</span>
          </button>
        </div>
      </div>

      {/* Aggregate Metric Cards */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-panel p-5 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>Total Scans Logged</span>
              <Database className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="mt-3 flex items-baseline space-x-2">
              <span className="text-3xl font-extrabold text-slate-100 font-mono">{stats.total_scans}</span>
              <span className="text-xs text-cyan-400 font-mono">SQLite / DB</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              Avg latency: <span className="text-slate-300 font-mono">{stats.average_response_time_ms} ms</span>
            </p>
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-rose-500/20">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>Phishing Threats Detected</span>
              <ShieldAlert className="w-4 h-4 text-rose-400" />
            </div>
            <div className="mt-3 flex items-baseline space-x-2">
              <span className="text-3xl font-extrabold text-rose-400 font-mono">{stats.phishing_detected}</span>
              <span className="text-xs text-rose-400/80 font-mono">({stats.phishing_percentage}%)</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              Flagged by XGBoost & Threat Feeds
            </p>
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-emerald-500/20">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>Legitimate Domains</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="mt-3 flex items-baseline space-x-2">
              <span className="text-3xl font-extrabold text-emerald-400 font-mono">{stats.legitimate_detected}</span>
              <span className="text-xs text-emerald-400/80 font-mono">
                ({(100 - stats.phishing_percentage).toFixed(1)}%)
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              Verified safe domain reputation
            </p>
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
              <span>Redis Cache Hit Rate</span>
              <Zap className="w-4 h-4 text-amber-400" />
            </div>
            <div className="mt-3 flex items-baseline space-x-2">
              <span className="text-3xl font-extrabold text-amber-400 font-mono">{stats.cache_hit_rate}%</span>
              <span className="text-xs text-slate-400 font-mono">({stats.cache_hit_count} hits)</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              Instant 1hr TTL caching active
            </p>
          </div>
        </div>
      )}

      {/* Top Targeted Domains & Filter Controls Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Top Targeted Phishing Domains Card */}
        <div className="lg:col-span-1 glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
            <TrendingUp className="w-5 h-5 text-rose-400" />
            <h3 className="font-bold text-slate-100 text-sm">Top Targeted Phishing Domains</h3>
          </div>
          <div className="space-y-2.5">
            {stats?.top_phishing_domains?.map((item: any, idx: number) => (
              <div key={idx} className="p-3 bg-slate-950/70 border border-slate-800/80 rounded-xl flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2.5 min-w-0 pr-2">
                  <span className="w-5 h-5 flex items-center justify-center bg-rose-950 text-rose-400 rounded-md font-mono text-[10px] font-bold shrink-0">
                    #{idx + 1}
                  </span>
                  <span className="font-mono text-slate-300 truncate">{item.domain}</span>
                </div>
                <span className="px-2 py-0.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-md font-mono text-[11px] shrink-0">
                  {item.count} scans
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Filter Controls & Search Box */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-slate-800 space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 border-b border-slate-800 pb-3 mb-4">
              <Filter className="w-5 h-5 text-cyan-400" />
              <h3 className="font-bold text-slate-100 text-sm">Filter Scan History Logs</h3>
            </div>

            <form onSubmit={handleSearchSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-400 mb-1.5 block">Search Domain or URL</label>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
                  <input
                    type="text"
                    value={domainFilter}
                    onChange={(e) => setDomainFilter(e.target.value)}
                    placeholder="Search domain (e.g. paypal, github, arnazon)..."
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-700/80 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 mb-1.5 block">Verdict Filter</label>
                  <select
                    value={verdictFilter}
                    onChange={(e) => setVerdictFilter(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950/80 border border-slate-700/80 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                  >
                    <option value="ALL">All Verdicts</option>
                    <option value="Phishing Website">Phishing Website</option>
                    <option value="Legitimate Website">Legitimate Website</option>
                    <option value="Suspicious Website">Suspicious Website</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 mb-1.5 block">Risk Level Filter</label>
                  <select
                    value={riskCategoryFilter}
                    onChange={(e) => setRiskCategoryFilter(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950/80 border border-slate-700/80 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                  >
                    <option value="ALL">All Risk Levels</option>
                    <option value="CRITICAL">CRITICAL (&gt;90%)</option>
                    <option value="HIGH">HIGH (70-90%)</option>
                    <option value="MEDIUM">MEDIUM (40-70%)</option>
                    <option value="LOW">LOW (20-40%)</option>
                    <option value="SAFE">SAFE (&lt;20%)</option>
                  </select>
                </div>
              </div>
            </form>
          </div>

          <div className="pt-2 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/80">
            <span>Showing <strong>{scans.length}</strong> matching log records</span>
            <button
              onClick={() => {
                setDomainFilter("");
                setVerdictFilter("ALL");
                setRiskCategoryFilter("ALL");
              }}
              className="text-cyan-400 hover:underline"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* Main Scan History Data Table */}
      <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-cyan-400" />
            <h3 className="font-bold text-slate-100 text-sm">Detailed Scan Audit Logs</h3>
          </div>
          <span className="text-xs font-mono text-slate-400">Order: Most Recent First</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 font-mono uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Domain & Target URL</th>
                <th className="px-6 py-4">Verdict</th>
                <th className="px-6 py-4">Risk Score</th>
                <th className="px-6 py-4">Model Used</th>
                <th className="px-6 py-4">Latency</th>
                <th className="px-6 py-4">Cache</th>
                <th className="px-6 py-4 text-right">Scanned At</th>
                <th className="px-4 py-4 text-center">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {scans.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-500">
                    No scan logs found matching the selected filters.
                  </td>
                </tr>
              ) : (
                scans.map((scan) => {
                  const isExpanded = expandedScanId === scan.id;
                  return (
                    <React.Fragment key={scan.id}>
                      <tr className="hover:bg-slate-900/50 transition-colors">
                        <td className="px-6 py-4 max-w-xs">
                          <div className="font-bold text-slate-200 truncate">{scan.domain}</div>
                          <div className="text-[11px] text-slate-500 truncate flex items-center space-x-1 mt-0.5">
                            <span>{scan.url}</span>
                            <a href={scan.url} target="_blank" rel="noreferrer" className="text-slate-500 hover:text-cyan-400">
                              <ExternalLink className="w-3 h-3 inline" />
                            </a>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {getVerdictBadge(scan.verdict)}
                        </td>
                        <td className="px-6 py-4">
                          {getRiskCategoryBadge(scan.risk_category, scan.risk_score)}
                        </td>
                        <td className="px-6 py-4 text-slate-400">
                          {scan.model_used || "XGBoost Ensemble"}
                        </td>
                        <td className="px-6 py-4 text-slate-400">
                          {scan.response_time_ms ? `${scan.response_time_ms} ms` : "120 ms"}
                        </td>
                        <td className="px-6 py-4">
                          {scan.cached ? (
                            <span className="px-2 py-0.5 bg-cyan-950 text-cyan-400 border border-cyan-500/30 text-[10px] rounded">
                              Cached
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 bg-slate-900 text-slate-500 border border-slate-800 text-[10px] rounded">
                              Live Scan
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right text-slate-400 text-[11px]">
                          {scan.scanned_at ? new Date(scan.scanned_at).toLocaleString() : "Just now"}
                        </td>
                        <td className="px-4 py-4 text-center">
                          <button
                            onClick={() => setExpandedScanId(isExpanded ? null : scan.id)}
                            className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-cyan-400 transition-all"
                          >
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        </td>
                      </tr>

                      {/* Expanded Details Row */}
                      {isExpanded && (
                        <tr className="bg-slate-950/90 border-b border-slate-800">
                          <td colSpan={8} className="px-8 py-5">
                            <div className="space-y-3 font-sans">
                              <div className="flex items-center space-x-2 text-xs font-bold text-cyan-400">
                                <Info className="w-4 h-4" />
                                <span>Threat Intelligence & Explanation Audit</span>
                              </div>
                              {scan.explanations && scan.explanations.length > 0 ? (
                                <ul className="space-y-1.5 text-xs text-slate-300">
                                  {scan.explanations.map((exp: string, i: number) => (
                                    <li key={i} className="flex items-center space-x-2">
                                      <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full shrink-0" />
                                      <span>{exp}</span>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="text-xs text-slate-500">No explicit threat flags triggered for this URL.</p>
                              )}
                              {scan.threat_intel_match && (
                                <div className="mt-2 inline-flex items-center space-x-2 px-3 py-1 bg-rose-950/60 border border-rose-500/30 text-rose-400 text-xs rounded-lg font-mono">
                                  <ShieldAlert className="w-3.5 h-3.5" />
                                  <span>Matched Threat Intel Blacklist (VirusTotal / OpenPhish / URLhaus)</span>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
