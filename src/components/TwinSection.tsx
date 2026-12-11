"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  Send,
  Sparkles,
  CheckCircle2,
  FileSearch,
  Terminal,
  BrainCircuit,
  ArrowRight,
  Layers,
  AlertTriangle,
  ShieldCheck,
  Copy,
  Check,
} from "lucide-react";
import type { AgentState } from "@/lib/resume-profile";

interface TwinSectionProps {
  initialStarters: string[];
  sampleJd: string;
}

interface LiveTwinResponse {
  mode: "qa" | "jd";
  headline: string;
  answer: string;
  matchScore: number | null;
  verifiedMatches: string[];
  transferableSkills: string[];
  guardrailTriggered?: boolean;
}

const STATE_METADATA: Record<
  AgentState,
  { label: string; asset: string; caption: string; badgeBg: string }
> = {
  idle: {
    label: "READY",
    asset: "/assets/avatar-desk.png",
    caption: "Grounded exclusively in public/Resume.pdf. Ask a question or paste a JD.",
    badgeBg: "bg-white",
  },
  listening: {
    label: "LISTENING",
    asset: "/assets/avatar-desk.png",
    caption: "Reading your prompt or role requirements...",
    badgeBg: "bg-[#00B4D8]/25",
  },
  thinking: {
    label: "ANALYZING",
    asset: "/assets/avatar-thinking.png",
    caption: "Parsing live Resume.pdf + running Groq guardrail chain...",
    badgeBg: "bg-[#FFB703]",
  },
  success: {
    label: "VERIFIED",
    asset: "/assets/avatar-done.png",
    caption: "Response verified strictly against the live resume!",
    badgeBg: "bg-[#00B4D8]",
  },
};

export default function TwinSection({
  initialStarters,
  sampleJd,
}: TwinSectionProps) {
  const [activeTab, setActiveTab] = useState<"qa" | "jd">("qa");
  const [agentState, setAgentState] = useState<AgentState>("idle");
  const [queryInput, setQueryInput] = useState("");
  const [jdInput, setJdInput] = useState("");
  const [starters, setStarters] = useState<string[]>(initialStarters);
  const [response, setResponse] = useState<LiveTwinResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedAnswer, setCopiedAnswer] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const isLoading = agentState === "thinking";

  const fetchDynamicStarters = async () => {
    try {
      const res = await fetch("/api/twin", { method: "GET" });
      if (!res.ok) return;
      const data = (await res.json()) as { starters?: string[] };
      if (Array.isArray(data.starters) && data.starters.length > 0) {
        setStarters(data.starters.slice(0, 4));
      }
    } catch {
      // Keep server-rendered resume starters
    }
  };

  useEffect(() => {
    void fetchDynamicStarters();
  }, []);

  const callTwinApi = async (mode: "qa" | "jd", input: string) => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    setErrorMsg(null);
    setCopiedAnswer(false);
    setAgentState("thinking");

    try {
      const res = await fetch("/api/twin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, input: trimmed }),
      });

      const data = (await res.json()) as LiveTwinResponse & { error?: string };

      if (!res.ok) {
        setErrorMsg(data.error || "Unable to complete request. Please try again.");
        setAgentState("idle");
        return;
      }

      setResponse(data);
      setAgentState("success");

      if (mode === "qa" && !data.guardrailTriggered) {
        void fetchDynamicStarters();
      }
    } catch {
      setErrorMsg("Network error reaching /api/twin. Please check your connection and try again.");
      setAgentState("idle");
    }
  };

  const handleAskSubmit = (e?: React.FormEvent, overrideQuery?: string) => {
    if (e) e.preventDefault();
    const targetQuery = (overrideQuery ?? queryInput).trim();
    if (!targetQuery) return;
    setActiveTab("qa");
    setQueryInput(targetQuery);
    void callTwinApi("qa", targetQuery);
  };

  const handleJdAnalyze = (overrideJd?: string) => {
    const text = (overrideJd ?? jdInput).trim();
    if (!text) return;
    setActiveTab("jd");
    setJdInput(text);
    void callTwinApi("jd", text);
  };

  const handleCopyAnswer = async () => {
    if (!response) return;
    const scoreLine =
      response.mode === "jd" && response.matchScore !== null
        ? `\nMatch Score: ${response.matchScore}%`
        : "";
    const summaryText = [
      `Lakshya Kumar Singh — ${response.headline}${scoreLine}`,
      "",
      response.answer,
      "",
      response.verifiedMatches.length > 0
        ? `Verified: ${response.verifiedMatches.join(", ")}`
        : "",
      response.transferableSkills.length > 0
        ? `Highlights: ${response.transferableSkills.join(" | ")}`
        : "",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedAnswer(true);
      setTimeout(() => setCopiedAnswer(false), 2200);
    } catch {
      setCopiedAnswer(true);
      setTimeout(() => setCopiedAnswer(false), 2200);
    }
  };

  const currentMeta = STATE_METADATA[agentState];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-16">
      {/* Page Header */}
      <div className="mb-8 sm:mb-10 space-y-2">
        <span className="font-mono text-xs font-bold uppercase tracking-widest bg-[#00B4D8] border-[2px] border-[#18181B] px-3 py-1 shadow-[2px_2px_0px_#18181B] inline-block">
          01 // LIVE RESUME-GROUNDED AI TWIN
        </span>
        <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-[#18181B]">
          Interactive Digital Twin
        </h1>
        <p className="font-sans text-sm sm:text-base text-[#18181B]/80 max-w-2xl">
          Trained directly on my verified <code className="font-mono text-xs bg-white border border-[#18181B] px-1.5 py-0.5">Profile</code>. 
          Interrogate my projects, verify technical skills, or paste a Job Description for an instant fit score.
        </p>
      </div>

      {/* Sticky Two-Panel Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Character Panel */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="sketch-card-lg bg-white overflow-hidden">
            {/* Compact Mobile Horizontal Header (< lg) */}
            <div className="flex lg:hidden items-center gap-4 p-4 bg-white">
              <div className="w-24 h-24 shrink-0 bg-[#FAF8F5] border-[2px] border-[#18181B] p-1.5 flex items-center justify-center">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={`mobile-${currentMeta.asset}`}
                    src={currentMeta.asset}
                    alt={`Lakshya avatar (${agentState})`}
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="w-full h-full object-contain"
                  />
                </AnimatePresence>
              </div>
              <div className="space-y-1.5 min-w-0">
                <span
                  className={`inline-block font-mono text-[11px] font-bold px-2 py-0.5 border-[2px] border-[#18181B] ${currentMeta.badgeBg}`}
                >
                  {currentMeta.label}
                </span>
                <p className="font-hand text-lg font-bold text-[#18181B] leading-snug">
                  &ldquo;{currentMeta.caption}&rdquo;
                </p>
              </div>
            </div>

            {/* Full Desktop Sticky Panel (>= lg) */}
            <div className="hidden lg:block">
              <div className="flex items-center justify-between px-4 py-2.5 border-b-[2.5px] border-[#18181B] bg-[#FAF8F5]">
                <span
                  className={`font-mono text-xs font-bold px-2.5 py-0.5 border-[2px] border-[#18181B] ${currentMeta.badgeBg}`}
                >
                  STATUS: {currentMeta.label}
                </span>
                {agentState !== "idle" && !isLoading && (
                  <button
                    type="button"
                    onClick={() => setAgentState("idle")}
                    className="font-mono text-xs font-bold px-2.5 py-1 bg-white border-[2px] border-[#18181B] hover:bg-[#FFB703]"
                  >
                    Reset Pose
                  </button>
                )}
              </div>

              <div className="relative h-[340px] bg-white flex items-center justify-center p-5 overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentMeta.asset}
                    src={currentMeta.asset}
                    alt={`Lakshya avatar (${agentState})`}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 12, scale: 0.96 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                    transition={{ type: "spring", stiffness: 110, damping: 16 }}
                    className="w-full h-full object-contain"
                  />
                </AnimatePresence>

                {isLoading && !prefersReducedMotion && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute top-4 right-4 bg-[#FFB703] border-[2px] border-[#18181B] px-3 py-1 shadow-[2px_2px_0px_#18181B] font-mono text-xs font-bold flex items-center gap-1.5"
                  >
                    <BrainCircuit className="w-3.5 h-3.5 animate-spin" />
                    <span>Grounding...</span>
                  </motion.div>
                )}
              </div>

              <div className="px-4 py-3 bg-[#FAF8F5] border-t-[2.5px] border-[#18181B]">
                <p className="font-hand text-xl font-bold text-[#18181B] leading-snug">
                  &ldquo;{currentMeta.caption}&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel: Two-Tab Console + Grounded Response Card */}
        <div className="lg:col-span-7 space-y-6">
          <div className="sketch-card-lg bg-white overflow-hidden">
            {/* Console Tabs (44px+ touch targets) */}
            <div className="grid grid-cols-2 border-b-[2.5px] border-[#18181B] bg-[#FAF8F5]">
              <button
                type="button"
                onClick={() => setActiveTab("qa")}
                className={`min-h-[48px] py-3 px-3 font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2 border-r-[2.5px] border-[#18181B] transition-colors ${
                  activeTab === "qa"
                    ? "bg-[#00B4D8] text-[#18181B]"
                    : "bg-[#FAF8F5] text-[#18181B]/70 hover:bg-white"
                }`}
              >
                <Terminal className="w-4 h-4 shrink-0" />
                <span>Ask Me Anything</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("jd")}
                className={`min-h-[48px] py-3 px-3 font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors ${
                  activeTab === "jd"
                    ? "bg-[#FFB703] text-[#18181B]"
                    : "bg-[#FAF8F5] text-[#18181B]/70 hover:bg-white"
                }`}
              >
                <FileSearch className="w-4 h-4 shrink-0" />
                <span>Job Description Matcher</span>
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-5">
              {/* Dynamic Starter Prompt Chips (Extracted from Resume.pdf) */}
              <div className="space-y-2">
                <span className="block font-mono text-xs font-bold uppercase text-[#18181B]/70">
                  Resume Prompts
                </span>
                <div className="flex flex-wrap gap-2">
                  {starters.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      disabled={isLoading}
                      onClick={() => handleAskSubmit(undefined, chip)}
                      className="sketch-pill bg-[#FAF8F5] hover:bg-[#FFB703] disabled:opacity-50 px-3 min-h-[44px] font-mono text-xs font-semibold text-[#18181B] transition-colors text-left"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>

              {activeTab === "qa" ? (
                <form onSubmit={handleAskSubmit} className="space-y-3">
                  <label
                    htmlFor="twin-qa-input"
                    className="block font-mono text-xs font-bold uppercase text-[#18181B]"
                  >
                    Ask a question
                  </label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      id="twin-qa-input"
                      type="text"
                      value={queryInput}
                      disabled={isLoading}
                      onFocus={() => {
                        if (!isLoading) setAgentState("listening");
                      }}
                      onChange={(e) => {
                        setQueryInput(e.target.value);
                        if (!isLoading && agentState !== "listening") {
                          setAgentState("listening");
                        }
                      }}
                      placeholder="Ask about projects, experience, certifications, or skills in the resume..."
                      className="flex-1 min-h-[44px] bg-[#FAF8F5] border-[2.5px] border-[#18181B] px-4 py-2.5 font-sans text-sm text-[#18181B] placeholder:text-[#18181B]/45 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#00B4D8]"
                    />
                    <button
                      type="submit"
                      disabled={isLoading || !queryInput.trim()}
                      className="sketch-btn bg-[#00B4D8] disabled:opacity-50 disabled:cursor-not-allowed text-[#18181B] font-display font-bold px-5 min-h-[44px] inline-flex items-center justify-center gap-2 shrink-0"
                    >
                      <span>{isLoading ? "Thinking..." : "Ask Twin"}</span>
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="twin-jd-textarea"
                      className="font-mono text-xs font-bold uppercase text-[#18181B]"
                    >
                      Paste Job Description
                    </label>
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => {
                        setJdInput(sampleJd);
                        setAgentState("listening");
                      }}
                      className="min-h-[44px] px-2 font-mono text-xs font-bold underline decoration-2 underline-offset-2 text-[#18181B] hover:text-[#00B4D8] disabled:opacity-50"
                    >
                      + Load Sample JD
                    </button>
                  </div>

                  <textarea
                    id="twin-jd-textarea"
                    rows={4}
                    value={jdInput}
                    disabled={isLoading}
                    onFocus={() => {
                      if (!isLoading) setAgentState("listening");
                    }}
                    onChange={(e) => {
                      setJdInput(e.target.value);
                      if (!isLoading && agentState !== "listening") {
                        setAgentState("listening");
                      }
                    }}
                    placeholder="Paste job requirements to match strictly against the live resume..."
                    className="w-full bg-[#FAF8F5] border-[2.5px] border-[#18181B] p-3.5 font-sans text-sm text-[#18181B] placeholder:text-[#18181B]/45 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#FFB703]"
                  />

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleJdAnalyze()}
                      disabled={isLoading || !jdInput.trim()}
                      className="sketch-btn bg-[#FFB703] disabled:opacity-50 disabled:cursor-not-allowed text-[#18181B] font-display font-bold px-5 min-h-[44px] inline-flex items-center gap-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>{isLoading ? "Evaluating..." : "Analyze JD Match"}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Error Callout */}
          {errorMsg && (
            <div
              role="alert"
              className="sketch-card bg-[#FFB703]/25 p-4 flex items-start gap-3"
            >
              <AlertTriangle className="w-5 h-5 text-[#18181B] shrink-0 mt-0.5" />
              <p className="font-mono text-xs sm:text-sm font-semibold text-[#18181B]">
                {errorMsg}
              </p>
            </div>
          )}

          {/* Grounded Response Card or Initial Prompt State */}
          <AnimatePresence mode="wait">
            {response ? (
              <motion.div
                key={`${response.headline}-${response.mode}-${agentState}`}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 110, damping: 16 }}
                className="sketch-card-lg bg-white p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b-[2px] border-dashed border-[#18181B]/30">
                  <div className="space-y-1">
                    <span className="font-mono text-[11px] font-bold uppercase text-[#00B4D8] inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>
                        {response.guardrailTriggered
                          ? "GUARDRAIL // SCOPE CHECK"
                          : response.mode === "jd"
                          ? "JD COMPATIBILITY ANALYSIS"
                          : "RESUME-GROUNDED RESPONSE"}
                      </span>
                    </span>
                    <h2 className="font-display font-bold text-xl sm:text-2xl text-[#18181B]">
                      {response.headline}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleCopyAnswer}
                      className={`sketch-pill min-h-[44px] px-3 font-mono text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                        copiedAnswer
                          ? "bg-[#00B4D8] text-[#18181B]"
                          : "bg-[#FAF8F5] hover:bg-[#FFB703] text-[#18181B]"
                      }`}
                    >
                      {copiedAnswer ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Answer</span>
                        </>
                      )}
                    </button>

                    {response.mode === "jd" && response.matchScore !== null && (
                      <div className="bg-[#FAF8F5] border-[2.5px] border-[#18181B] shadow-[3px_3px_0px_#18181B] px-4 py-1.5 text-center">
                        <div className="font-mono text-[10px] font-bold uppercase text-[#18181B]/70">
                          Match Score
                        </div>
                        <div className="font-display font-bold text-2xl text-[#18181B]">
                          {response.matchScore}%
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {response.mode === "jd" && response.matchScore !== null && (
                  <div className="w-full h-3.5 bg-[#FAF8F5] border-[2px] border-[#18181B] overflow-hidden">
                    <motion.div
                      initial={prefersReducedMotion ? false : { width: 0 }}
                      animate={{ width: `${response.matchScore}%` }}
                      transition={{ type: "spring", stiffness: 90, damping: 16 }}
                      className="h-full border-r-[2px] border-[#18181B] bg-[#FFB703]"
                    />
                  </div>
                )}

                <p className="font-sans text-sm sm:text-base leading-relaxed text-[#18181B]/90">
                  {response.answer}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  <div className="bg-[#FAF8F5] border-[2px] border-[#18181B] p-4 space-y-2.5">
                    <div className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-[#18181B]">
                      <CheckCircle2 className="w-4 h-4 text-[#00B4D8]" />
                      <span>
                        {response.mode === "jd"
                          ? "Verified Matches"
                          : "Referenced Resume Skills & Builds"}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {response.verifiedMatches.map((skill) => (
                        <span
                          key={skill}
                          className="bg-[#00B4D8]/20 border-[1.5px] border-[#18181B] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#18181B]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="bg-[#FAF8F5] border-[2px] border-[#18181B] p-4 space-y-2.5">
                    <div className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-[#18181B]">
                      <Layers className="w-4 h-4 text-[#FFB703]" />
                      <span>
                        {response.mode === "jd"
                          ? "Transferable Skills & Gaps"
                          : "Verified Takeaways"}
                      </span>
                    </div>
                    <ul className="space-y-1.5">
                      {response.transferableSkills.map((item) => (
                        <li
                          key={item}
                          className="font-sans text-xs sm:text-[13px] font-medium text-[#18181B] flex items-start gap-1.5"
                        >
                          <span className="font-mono text-[#18181B] font-bold">→</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="idle-prompt"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="sketch-card bg-white p-5 sm:p-6 space-y-2"
              >
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#00B4D8]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Resume-Only Knowledge Base Ready</span>
                </div>
                <p className="font-sans text-sm sm:text-base text-[#18181B]/80">
                  Select any prompt above, ask a question about what&apos;s in{" "}
                  <code className="font-mono text-xs">Resume.pdf</code>, or switch to{" "}
                  <span className="font-semibold text-[#18181B]">Job Description Matcher</span>{" "}
                  to evaluate role fit.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
