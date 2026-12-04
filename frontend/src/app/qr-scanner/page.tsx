"use client";

import { useState, useRef } from "react";
import { QrCode, Upload, ShieldAlert, CheckCircle, RefreshCw, Camera, X } from "lucide-react";
import { RiskMeter } from "@/components/RiskMeter";
import { ShapExplainer } from "@/components/ShapExplainer";
import { API_BASE_URL } from "@/lib/api";

export default function QrScannerPage() {
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<any>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [manualUrl, setManualUrl] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show preview
    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target?.result as string);
    reader.readAsDataURL(file);

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`${API_BASE_URL}/scan-qr`, {
        method: "POST",
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        setResult(data);
      } else {
        // If backend QR endpoint returns error, show message
        setResult({
          extracted_url: "Unable to decode QR code",
          verdict: "Unknown",
          risk_score: 0,
          risk_category: "UNKNOWN",
          shap_contributions: [],
          explanations: ["Could not extract URL from QR code image. Please try a clearer image."]
        });
      }
    } catch (err) {
      console.error("QR scan failed:", err);
      setResult({
        extracted_url: "Backend offline",
        verdict: "Unknown",
        risk_score: 0,
        risk_category: "UNKNOWN",
        shap_contributions: [],
        explanations: ["Backend API is not reachable. Start the server with: python run.py"]
      });
    } finally {
      setLoading(false);
    }
  };

  const handleManualUrlScan = async () => {
    if (!manualUrl.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: manualUrl }),
      });
      if (res.ok) {
        const data = await res.json();
        setResult({ ...data, extracted_url: manualUrl });
      }
    } catch (err) {
      console.error("Manual QR URL scan failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const clearResult = () => {
    setResult(null);
    setPreview(null);
    setManualUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="glass-panel p-8 rounded-3xl space-y-4 border border-slate-800 bg-gradient-to-br from-slate-900/90 via-[#0f172a] to-[#131b2e]">
        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-full text-xs text-cyan-300 font-semibold">
          <QrCode className="w-3.5 h-3.5 text-cyan-400" />
          <span>Module: Quishing Defense Engine</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">QR Code Phishing Inspector</h1>
        <p className="text-sm text-slate-400 font-medium leading-relaxed">
          Upload QR code images to extract hidden target URLs and inspect them for phishing vectors. You can also paste a URL manually for direct analysis.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upload Zone */}
        <div className="glass-panel p-8 rounded-3xl space-y-6 border border-slate-800">
          {/* File Upload */}
          <div
            className="border-2 border-dashed border-slate-700 rounded-2xl p-8 text-center cursor-pointer hover:border-cyan-500/50 transition-all"
            onClick={() => fileInputRef.current?.click()}
          >
            {preview ? (
              <div className="relative inline-block">
                <img src={preview} alt="QR Preview" className="max-w-[200px] max-h-[200px] rounded-xl mx-auto" />
                <button
                  onClick={(e) => { e.stopPropagation(); clearResult(); }}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-slate-800 border border-slate-600 rounded-full flex items-center justify-center text-slate-400 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <>
                <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-900 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-lg shadow-cyan-500/10 mb-4">
                  <Upload className="w-7 h-7" />
                </div>
                <h3 className="text-sm font-bold text-white">Drop QR Image Here</h3>
                <p className="text-xs text-slate-400 mt-1">Supports PNG, JPG, WEBP</p>
              </>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />

          {/* Manual URL Input */}
          <div className="space-y-3">
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Or paste extracted QR URL manually:</p>
            <div className="flex gap-2">
              <input
                type="text"
                value={manualUrl}
                onChange={(e) => setManualUrl(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleManualUrlScan()}
                placeholder="http://suspicious-qr-target.xyz/login"
                className="flex-1 px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
              />
              <button
                onClick={handleManualUrlScan}
                disabled={loading || !manualUrl.trim()}
                className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold text-xs rounded-xl hover:brightness-110 transition-all cursor-pointer disabled:opacity-50"
              >
                Scan
              </button>
            </div>
          </div>
        </div>

        {/* Scan Results */}
        {loading ? (
          <div className="glass-panel p-8 rounded-3xl border border-slate-800 flex flex-col items-center justify-center space-y-3 text-slate-400 text-xs font-mono">
            <RefreshCw className="w-6 h-6 animate-spin text-cyan-400" />
            <span>Decoding QR barcode & analyzing target URL...</span>
          </div>
        ) : result ? (
          <div className="space-y-6">
            {/* Extracted URL Display */}
            {result.extracted_url && (
              <div className="glass-panel p-4 rounded-2xl border border-slate-800">
                <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-1">Extracted Target URL</p>
                <p className="text-xs font-mono text-cyan-300 break-all">{result.extracted_url}</p>
              </div>
            )}

            <RiskMeter
              score={result.risk_score}
              verdict={result.verdict}
              category={result.risk_category}
            />
            <ShapExplainer
              contributions={result.shap_contributions}
              explanations={result.explanations}
            />
          </div>
        ) : (
          <div className="glass-panel p-8 rounded-3xl border border-slate-800 flex items-center justify-center text-center text-slate-500 text-xs font-medium">
            Upload a QR code image or paste a URL to trigger Quishing analysis.
          </div>
        )}
      </div>
    </div>
  );
}
