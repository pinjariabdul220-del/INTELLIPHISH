"use client";

import { useState } from "react";
import { Bot, Send, User, RefreshCw } from "lucide-react";
import { askAiAssistant } from "@/lib/api";

export default function AiAssistantPage() {
  const [messages, setMessages] = useState<Array<{ sender: "user" | "ai"; text: string }>>([
    {
      sender: "ai",
      text: "Hello! I am your IntelliPhish Cyber Security AI Assistant. Ask me anything about website risk scores, SHAP feature attributions, homograph attacks, or credential protection."
    }
  ]);
  const [input, setInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const sampleQuestions = [
    "Why is a domain created yesterday dangerous?",
    "What is a Homograph Attack?",
    "How does SHAP explain phishing predictions?",
    "How does Chrome Credential Guard block password theft?"
  ];

  const handleSend = async (queryText?: string) => {
    const q = queryText || input;
    if (!q.trim()) return;

    const userMsg = { sender: "user" as const, text: q };
    setMessages((prev) => [...prev, userMsg]);
    if (!queryText) setInput("");
    setLoading(true);

    try {
      const res = await askAiAssistant(q);
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: res.response || "IntelliPhish AI Assistant: Multi-layer threat analysis complete." }
      ]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto flex flex-col h-[calc(100vh-140px)]">
      {/* Header */}
      <div className="glass-panel p-6 rounded-3xl space-y-2 shrink-0 border border-slate-800 bg-gradient-to-br from-slate-900/90 via-[#0f172a] to-[#131b2e]">
        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-full text-xs text-cyan-300 font-semibold">
          <Bot className="w-3.5 h-3.5 text-cyan-400" />
          <span>Module: Cyber Security AI Assistant</span>
        </div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">AI Cyber Threat Assistant</h1>
        <p className="text-xs text-slate-400 font-medium">Ask natural language questions about phishing vectors and explainable security decisions.</p>
      </div>

      {/* Chat Messages Area */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex-1 overflow-y-auto space-y-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex items-start space-x-3 ${msg.sender === "user" ? "flex-row-reverse space-x-reverse" : ""}`}
          >
            <div className={`p-2.5 rounded-2xl shrink-0 ${msg.sender === "user" ? "bg-cyan-500 text-slate-950" : "bg-slate-900 text-cyan-400 border border-slate-800"}`}>
              {msg.sender === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>
            <div
              className={`p-4 rounded-2xl text-xs leading-relaxed max-w-lg shadow-sm font-medium ${
                msg.sender === "user"
                  ? "bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-semibold"
                  : "bg-slate-900/90 border border-slate-800 text-slate-200"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center space-x-3 text-xs text-slate-400 font-mono p-2">
            <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
            <span>Analyzing threat queries with Cyber AI Engine...</span>
          </div>
        )}
      </div>

      {/* Suggested Questions */}
      <div className="flex flex-wrap gap-2 shrink-0">
        {sampleQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(q)}
            className="text-[11px] px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl transition-all font-medium cursor-pointer"
          >
            💬 {q}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <div className="glass-panel p-3 rounded-2xl border border-slate-800 flex items-center space-x-2 shrink-0">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Ask AI Assistant e.g. Why is this website marked as dangerous?"
          className="flex-1 px-4 py-2 bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none font-medium"
        />
        <button
          onClick={() => handleSend()}
          disabled={loading || !input.trim()}
          className="p-2.5 bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold rounded-xl hover:brightness-110 transition-all disabled:opacity-40 cursor-pointer shadow-md shadow-cyan-500/20"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
