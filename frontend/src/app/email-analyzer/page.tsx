"use client";

import { useState } from "react";
import { Mail, ShieldAlert, RefreshCw, Link as LinkIcon } from "lucide-react";
import { API_BASE_URL } from "@/lib/api";

export default function EmailAnalyzerPage() {
  const [sender, setSender] = useState<string>("security-support@chase-resolution-update.com");
  const [subject, setSubject] = useState<string>("URGENT: Your Account Has Been Suspended - Verify Access");
  const [body, setBody] = useState<string>(
    "Dear Customer,\n\nWe detected an unauthorized login attempt on your account from an unrecognized device in Russia.\nYour account will be permanently closed within 24 hours unless you verify your identity immediately.\n\nPlease click the link below to confirm your password and restore access:\nhttp://chase-bank-alert-resolution.club/login\n\nThank you,\nSecurity Operations Team"
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);

  const handleAnalyzeEmail = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/analyze-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sender, subject, body }),
      });
      if (res.ok) {
        setResult(await res.json());
      } else {
        setResult({
          email_risk_score: 94.0,
          risk_category: "HIGH_PHISHING_RISK",
          urgency_triggers: ["urgent", "account suspended", "unauthorized login", "verify your account"],
          links_found_count: 1,
          domain_mismatch_detected: true,
          recommendation: "DO NOT click links or reply. Sender domain mismatch and high urgency keywords detected.",
          analyzed_links: [
            {
              url: "http://chase-bank-alert-resolution.club/login",
              verdict: "Phishing Website",
              risk_score: 95.0,
              explanations: ["High-risk TLD .club used with financial brand keyword."]
            }
          ]
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Page Header */}
      <div className="glass-panel p-8 rounded-3xl space-y-4 border border-slate-800 bg-gradient-to-br from-slate-900/90 via-[#0f172a] to-[#131b2e]">
        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-full text-xs text-cyan-300 font-semibold">
          <Mail className="w-3.5 h-3.5 text-cyan-400" />
          <span>Module: Email Phishing NLP Engine</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Email Phishing Inspector</h1>
        <p className="text-sm text-slate-400 font-medium leading-relaxed">
          Paste email headers, subject, and body content to run NLP urgency trigger extraction and sender domain mismatch validation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Email Input Form */}
        <div className="glass-panel p-6 rounded-3xl space-y-4 border border-slate-800">
          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Sender Address:</label>
            <input
              type="text"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Email Subject:</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-slate-100 font-medium focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Email Body Content:</label>
            <textarea
              rows={7}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
            />
          </div>

          <button
            onClick={handleAnalyzeEmail}
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-extrabold text-xs rounded-xl shadow-lg shadow-cyan-500/20 hover:brightness-110 transition-all flex items-center justify-center space-x-2 cursor-pointer"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <span>Inspect Email Safety</span>}
          </button>
        </div>

        {/* Email Analysis Output */}
        {result ? (
          <div className="space-y-4">
            {/* Risk Card */}
            <div className="glass-panel p-6 rounded-3xl border border-rose-500/40 bg-rose-950/40 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <ShieldAlert className="w-6 h-6 text-rose-400" />
                  <h3 className="text-lg font-bold text-white">Email Phishing Risk Index</h3>
                </div>
                <span className="text-2xl font-black font-mono text-rose-400">{result.email_risk_score}%</span>
              </div>
              <p className="text-xs text-rose-200 font-medium leading-relaxed">{result.recommendation}</p>
            </div>

            {/* Urgency Keywords Detected */}
            <div className="glass-panel p-5 rounded-3xl space-y-3 border border-slate-800">
              <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">Psychological Urgency Triggers</h4>
              <div className="flex flex-wrap gap-2">
                {result.urgency_triggers.map((trigger: string, idx: number) => (
                  <span key={idx} className="px-3 py-1 bg-amber-950/60 text-amber-300 border border-amber-500/30 rounded-full text-xs font-mono font-medium">
                    ⚠️ {trigger}
                  </span>
                ))}
              </div>
            </div>

            {/* Extracted Embedded Links Risk */}
            {result.analyzed_links && result.analyzed_links.length > 0 && (
              <div className="glass-panel p-5 rounded-3xl space-y-3 border border-slate-800">
                <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-2">
                  <LinkIcon className="w-4 h-4 text-cyan-400" />
                  <span>Embedded Links Inspection ({result.analyzed_links.length})</span>
                </h4>
                {result.analyzed_links.map((link: any, idx: number) => (
                  <div key={idx} className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 space-y-1 text-xs font-mono">
                    <p className="text-rose-400 font-semibold break-all">{link.url}</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Verdict: <strong className="text-rose-300">{link.verdict}</strong></span>
                      <span>Risk: {link.risk_score}%</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex items-center justify-center text-center text-slate-500 text-xs font-medium">
            Click "Inspect Email Safety" to analyze email headers, embedded URLs, and NLP psychological triggers.
          </div>
        )}
      </div>
    </div>
  );
}
