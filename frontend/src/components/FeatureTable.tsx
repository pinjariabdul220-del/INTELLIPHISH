"use client";

import { Layers, ShieldCheck, AlertOctagon, Terminal } from "lucide-react";

interface FeatureTableProps {
  features: Record<string, any>;
}

export function FeatureTable({ features }: FeatureTableProps) {
  if (!features) return null;

  const urlFeatures = [
    { label: "URL Length", val: features.url_length, safe: features.url_length < 55 },
    { label: "Shannon String Entropy", val: features.entropy?.toFixed(2), safe: features.entropy < 4.2 },
    { label: "Raw IP Hostname", val: features.has_ip ? "Yes (IP Used)" : "No (Domain Used)", safe: !features.has_ip },
    { label: "@ Symbol Redirection", val: features.has_at_symbol ? "Present" : "None", safe: !features.has_at_symbol },
    { label: "Subdomain Nesting Depth", val: features.subdomain_count, safe: features.subdomain_count <= 2 },
  ];

  const domainFeatures = [
    { label: "High-Risk TLD (.xyz, .top)", val: features.suspicious_tld ? "Suspicious" : "Standard", safe: !features.suspicious_tld },
    { label: "Estimated Domain Age", val: features.domain_age_days ? `${features.domain_age_days} Days` : "Unknown (Zero-Day)", safe: features.domain_age_days > 60 },
    { label: "SSL Certificate Encrypted", val: features.ssl_valid ? "Valid HTTPS" : "Invalid / None", safe: features.ssl_valid },
  ];

  const contentFeatures = [
    { label: "Password Input Form Field", val: features.has_password_input ? "Detected" : "None", safe: !features.has_password_input },
    { label: "External Form Action Destination", val: features.external_form_action ? "External Server" : "Internal Server", safe: !features.external_form_action },
    { label: "Obfuscated JavaScript (eval/unescape)", val: features.obfuscated_js ? "Detected" : "Clean", safe: !features.obfuscated_js },
  ];

  return (
    <div className="glass-panel p-6 rounded-3xl space-y-6 border border-slate-800">
      <div className="flex items-center space-x-3 border-b border-slate-800/80 pb-4">
        <div className="p-2 bg-cyan-500/10 border border-cyan-500/30 rounded-xl text-cyan-400">
          <Layers className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-white">Multi-Layer Extracted Features</h3>
          <p className="text-xs text-slate-400 font-medium">Technical security metrics extracted by IntelliPhish inspection engine.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Layer 1: URL & Host */}
        <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 space-y-3">
          <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase flex items-center space-x-1.5">
            <Terminal className="w-3.5 h-3.5" />
            <span>URL & Host Layer</span>
          </h4>
          <div className="space-y-2 text-xs">
            {urlFeatures.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between py-1 border-b border-slate-800/50">
                <span className="text-slate-400 font-medium">{item.label}</span>
                <span className={`font-mono font-bold px-2 py-0.5 rounded-full text-[10px] ${item.safe ? "bg-emerald-950/60 text-emerald-300 border border-emerald-500/30" : "bg-rose-950/60 text-rose-300 border border-rose-500/30"}`}>
                  {item.val}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Layer 2: Domain & SSL */}
        <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 space-y-3">
          <h4 className="text-xs font-mono font-bold text-emerald-400 uppercase flex items-center space-x-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Domain & SSL Security Layer</span>
          </h4>
          <div className="space-y-2 text-xs">
            {domainFeatures.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between py-1 border-b border-slate-800/50">
                <span className="text-slate-400 font-medium">{item.label}</span>
                <span className={`font-mono font-bold px-2 py-0.5 rounded-full text-[10px] ${item.safe ? "bg-emerald-950/60 text-emerald-300 border border-emerald-500/30" : "bg-rose-950/60 text-rose-300 border border-rose-500/30"}`}>
                  {item.val}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Layer 3: HTML DOM & Form Security */}
        <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 space-y-3">
          <h4 className="text-xs font-mono font-bold text-amber-400 uppercase flex items-center space-x-1.5">
            <AlertOctagon className="w-3.5 h-3.5" />
            <span>HTML DOM & Form Security Layer</span>
          </h4>
          <div className="space-y-2 text-xs">
            {contentFeatures.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between py-1 border-b border-slate-800/50">
                <span className="text-slate-400 font-medium">{item.label}</span>
                <span className={`font-mono font-bold px-2 py-0.5 rounded-full text-[10px] ${item.safe ? "bg-emerald-950/60 text-emerald-300 border border-emerald-500/30" : "bg-rose-950/60 text-rose-300 border border-rose-500/30"}`}>
                  {item.val}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
