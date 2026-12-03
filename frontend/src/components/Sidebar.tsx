"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  ShieldAlert, 
  LayoutDashboard, 
  QrCode, 
  Mail, 
  Globe, 
  BarChart3, 
  Bot, 
  Download,
  History
} from "lucide-react";

export function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { name: "Live URL Scanner", href: "/", icon: LayoutDashboard },
    { name: "QR Code Inspector", href: "/qr-scanner", icon: QrCode },
    { name: "Email Phishing NLP", href: "/email-analyzer", icon: Mail },
    { name: "Live Threat Feed", href: "/threat-map", icon: Globe },
    { name: "Scan History", href: "/scan-history", icon: History },
    { name: "ML Benchmarks", href: "/model-benchmarks", icon: BarChart3 },
    { name: "AI Threat Assistant", href: "/ai-assistant", icon: Bot },
  ];

  return (
    <aside className="w-64 border-r border-slate-800/80 bg-[#0b0f19]/90 backdrop-blur-xl flex flex-col justify-between h-screen sticky top-0 z-40 p-4">
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="flex items-center space-x-3 px-3 py-2 border-b border-slate-800/60 pb-5">
          <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/30 rounded-2xl shadow-lg shadow-cyan-500/10">
            <ShieldAlert className="w-6 h-6 text-cyan-400" />
          </div>
          <div>
            <span className="font-black text-lg tracking-tight text-white block">IntelliPhish</span>
            <span className="text-[10px] text-cyan-400 font-mono font-semibold tracking-wider uppercase block">AI Security Platform</span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center space-x-3 px-3.5 py-3 rounded-2xl text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-md shadow-cyan-500/5 font-bold"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-cyan-400" : "text-slate-500"}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Chrome Extension Download Card */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 space-y-3 bg-gradient-to-br from-slate-900/90 via-[#0f172a] to-[#131b2e]">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
          <span className="text-xs font-bold text-white">Chrome Extension</span>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
          Install Credential Guard to block password theft in real-time.
        </p>
        <a
          href="/extension/IntelliPhish-Extension.zip"
          download
          className="flex items-center justify-center space-x-2 w-full py-2.5 bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-cyan-500/20 hover:brightness-110 transition-all cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download Zip</span>
        </a>
      </div>
    </aside>
  );
}
