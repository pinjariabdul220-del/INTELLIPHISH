"use client";

import { useEffect, useState } from "react";
import { Globe, Activity, RefreshCw } from "lucide-react";
import { getThreatFeed } from "@/lib/api";

export default function ThreatMapPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    getThreatFeed().then((res) => {
      setData(res);
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="glass-panel p-8 rounded-3xl space-y-4 border border-slate-800 bg-gradient-to-br from-slate-900/90 via-[#0f172a] to-[#131b2e]">
        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-full text-xs text-cyan-300 font-semibold">
          <Globe className="w-3.5 h-3.5 text-cyan-400" />
          <span>Module: Real-Time Threat Intelligence</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Live Global Threat Map & Feeds</h1>
        <p className="text-sm text-slate-400 font-medium leading-relaxed">
          Real-time stream of verified active phishing campaigns reported across PhishTank, OpenPhish, VirusTotal, and URLhaus.
        </p>
      </div>

      {/* Country Threat Statistics Cards */}
      {data && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {data.global_stats.map((stat: any, idx: number) => (
            <div key={idx} className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1">
              <div className="flex items-center justify-between text-xs text-slate-400 font-mono font-medium">
                <span>{stat.country}</span>
                <span className="text-[10px] px-2 py-0.5 bg-rose-950/60 text-rose-300 border border-rose-500/30 rounded-full font-bold">{stat.risk}</span>
              </div>
              <p className="text-2xl font-black font-mono text-white">{stat.attack_count}</p>
              <span className="text-[10px] text-slate-500 font-medium">Phishing Sites 24h</span>
            </div>
          ))}
        </div>
      )}

      {/* Active Threat Stream Table */}
      <div className="glass-panel p-6 rounded-3xl space-y-4 border border-slate-800">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-rose-400 animate-pulse" />
            <h3 className="text-base font-bold text-white">Live Threat Feed Stream</h3>
          </div>
          <span className="text-xs font-mono font-semibold text-cyan-400">Updated Real-Time</span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-400 text-xs flex items-center justify-center space-x-2">
            <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
            <span>Connecting to Threat Intelligence Feeds...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] font-mono text-slate-400 uppercase bg-slate-900/80 border-b border-slate-800">
                <tr>
                  <th className="p-3">Source Feed</th>
                  <th className="p-3">Target Brand</th>
                  <th className="p-3">Malicious URL</th>
                  <th className="p-3">IP / Host</th>
                  <th className="p-3">Origin</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
                {data.feeds.map((feed: any, idx: number) => (
                  <tr key={idx} className="hover:bg-slate-900/40 transition-all">
                    <td className="p-3 font-semibold text-white">{feed.source}</td>
                    <td className="p-3 text-cyan-300 font-sans font-bold">{feed.target}</td>
                    <td className="p-3 text-rose-400 font-semibold max-w-xs truncate">{feed.url}</td>
                    <td className="p-3 text-slate-400">{feed.ip}</td>
                    <td className="p-3 text-slate-400">{feed.country}</td>
                    <td className="p-3">
                      <span className="px-2.5 py-0.5 bg-rose-950/60 text-rose-300 border border-rose-500/30 rounded-full text-[10px] font-bold">
                        {feed.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
