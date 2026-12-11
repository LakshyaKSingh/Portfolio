"use client";

import React, { useRef, useState } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";
import { Cpu, Search, Zap, ArrowDown } from "lucide-react";
import type { ProjectItem, StackCategory } from "@/lib/resume-profile";

interface BuildsSectionProps {
  projects: ProjectItem[];
  stackCategories: StackCategory[];
}

function ProjectBentoCard({
  project,
  index,
  prefersReducedMotion,
}: {
  project: ProjectItem;
  index: number;
  prefersReducedMotion: boolean | null;
}) {
  const isCyan = project.accent === "cyan";

  return (
    <motion.article
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      whileHover={prefersReducedMotion ? undefined : { y: -4 }}
      transition={{ type: "spring", stiffness: 120, damping: 16, delay: index * 0.04 }}
      className={`sketch-card-lg bg-white p-6 flex flex-col justify-between gap-5 ${
        project.featuredWide ? "md:col-span-2" : ""
      }`}
    >
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`font-mono text-xs font-bold px-2.5 py-1 border-[2px] border-[#18181B] ${
              isCyan ? "bg-[#00B4D8]" : "bg-[#FFB703]"
            }`}
          >
            {project.subtitle}
          </span>
          <span className="font-mono text-xs font-semibold text-[#18181B]/65">
            0{index + 1}
          </span>
        </div>

        <h2 className="font-display font-bold text-2xl sm:text-[26px] leading-tight text-[#18181B]">
          {project.title}
        </h2>

        <p className="font-sans text-sm sm:text-base leading-relaxed text-[#18181B]/85">
          {project.summary}
        </p>

        <div className="bg-[#FAF8F5] border-[2px] border-dashed border-[#18181B] px-3.5 py-2.5">
          <div className="font-mono text-[10px] font-bold uppercase text-[#18181B]/60 mb-1">
            Stack Pipeline
          </div>
          <div className="font-mono text-xs font-semibold text-[#18181B]">
            {project.architectureNote}
          </div>
        </div>
      </div>

      <div className="pt-4 border-t-[2px] border-[#18181B]/15 space-y-3">
        <p className="font-hand text-xl font-bold text-[#18181B] leading-snug">
          ★ {project.metrics}
        </p>
        {project.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="font-mono text-[11px] font-semibold bg-[#FAF8F5] border-[1.5px] border-[#18181B] px-2.5 py-1"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.article>
  );
}

export default function BuildsSection({
  projects,
  stackCategories,
}: BuildsSectionProps) {
  const [activeNodeId, setActiveNodeId] = useState<string>("planner");
  const pipelineRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const topTools = stackCategories.flatMap((c) => c.items).slice(0, 6);

  const pipelineNodes = [
    {
      id: "planner",
      label: "Planning Agent",
      role: "Decomposes incoming prompt or job description into structured verification tasks and scope checks.",
      tools: ["Task DAG", "Scope Router", "Schema Guard"],
      packetLabel: "INTENT_PLAN.json",
      status: "ROUTING",
    },
    {
      id: "rag",
      label: "RAG & Search Agent",
      role: `Dynamically retrieves verified facts exclusively from public/Resume.pdf across ${projects.length} listed project(s).`,
      tools: projects.slice(0, 3).map((p) => p.title.split("–")[0].trim()),
      packetLabel: "RESUME_PDF_TEXT[]",
      status: "GROUNDING",
    },
    {
      id: "executor",
      label: "Execution Agent",
      role: "Synthesizes grounded answers and honest JD compatibility scores strictly from resume evidence.",
      tools: topTools.length > 0 ? topTools.slice(0, 3) : ["JSON Output", "Verification"],
      packetLabel: "VERIFIED_OUT.json",
      status: "VERIFIED",
    },
  ];

  const { scrollYProgress } = useScroll({
    target: pipelineRef,
    offset: ["start 90%", "center 45%"],
  });

  const mappedProgress = useTransform(scrollYProgress, [0, 1], [0.15, 1]);
  const smoothPathLength = useSpring(mappedProgress, {
    stiffness: 100,
    damping: 20,
    restDelta: 0.001,
  });

  const activeNode =
    pipelineNodes.find((n) => n.id === activeNodeId) ?? pipelineNodes[0];

  const getNodeIcon = (id: string) => {
    if (id === "planner") return <Cpu className="w-4 h-4" />;
    if (id === "rag") return <Search className="w-4 h-4" />;
    return <Zap className="w-4 h-4" />;
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-16 space-y-12">
      {/* Page Header */}
      <div className="space-y-2">
        <span className="font-mono text-xs font-bold uppercase tracking-widest bg-[#FFB703] border-[2px] border-[#18181B] px-3 py-1 shadow-[2px_2px_0px_#18181B] inline-block">
          02 // PROJECTS &amp; MULTI-AGENT ARCHITECTURE
        </span>
        <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-[#18181B]">
          Systems &amp; Production Builds
        </h1>
        <p className="font-sans text-sm sm:text-base text-[#18181B]/80 max-w-2xl">
          Interactive AI Twin architecture and featured builds parsed dynamically from{" "}
          <code className="font-mono text-xs bg-white border border-[#18181B] px-1.5 py-0.5">
            Resume.pdf
          </code>
          .
        </p>
      </div>

      {/* Interactive Agent Pipeline Diagram */}
      <div ref={pipelineRef} className="sketch-card-lg bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00B4D8] border border-[#18181B]" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider">
              Resume-Grounded Multi-Agent Pipeline
            </span>
          </div>
          <span className="font-hand text-lg text-[#18181B]/75">
            Tap any agent node to inspect data flow
          </span>
        </div>

        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 md:gap-2">
          {pipelineNodes.map((node, idx) => {
            const isSelected = activeNodeId === node.id;
            return (
              <React.Fragment key={node.id}>
                <motion.button
                  type="button"
                  whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                  onClick={() => setActiveNodeId(node.id)}
                  className={`flex-1 min-h-[72px] text-left p-4 border-[2.5px] border-[#18181B] transition-colors ${
                    isSelected
                      ? "bg-[#00B4D8]/20 shadow-[4px_4px_0px_#18181B]"
                      : "bg-[#FAF8F5] hover:bg-white shadow-[2px_2px_0px_#18181B]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-2 font-display font-bold text-base text-[#18181B]">
                      <span className="p-1.5 bg-[#FFB703] border border-[#18181B]">
                        {getNodeIcon(node.id)}
                      </span>
                      <span>{node.label}</span>
                    </span>
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 bg-white border border-[#18181B]">
                      {node.status}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-[#18181B]/70 truncate">
                    payload: {node.packetLabel}
                  </p>
                </motion.button>

                {idx < pipelineNodes.length - 1 && (
                  <div className="hidden md:flex items-center justify-center w-16 lg:w-24 relative shrink-0">
                    <svg className="w-full h-8 overflow-visible" viewBox="0 0 96 32">
                      <line
                        x1="2"
                        y1="16"
                        x2="86"
                        y2="16"
                        stroke="#18181B"
                        strokeOpacity="0.2"
                        strokeWidth="2.5"
                        strokeDasharray="4 4"
                      />
                      <motion.path
                        d="M 2 16 Q 44 6 86 16"
                        fill="none"
                        stroke="#18181B"
                        strokeWidth="3"
                        strokeLinecap="round"
                        style={prefersReducedMotion ? undefined : { pathLength: smoothPathLength }}
                      />
                      <motion.path
                        d="M 2 16 Q 44 6 86 16"
                        fill="none"
                        stroke="#00B4D8"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        style={prefersReducedMotion ? undefined : { pathLength: smoothPathLength }}
                      />
                      <polygon points="84,10 95,16 84,22" fill="#18181B" />
                    </svg>
                  </div>
                )}

                {idx < pipelineNodes.length - 1 && (
                  <div className="flex md:hidden justify-center py-0.5">
                    <ArrowDown className="w-5 h-5 text-[#18181B]" />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeNode.id}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", stiffness: 120, damping: 16 }}
            className="mt-4 pt-4 border-t-[2px] border-dashed border-[#18181B]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <p className="font-sans text-sm text-[#18181B]/90">
              <span className="font-mono font-bold mr-2">[{activeNode.label}]</span>
              {activeNode.role}
            </p>
            <div className="flex flex-wrap gap-1.5 shrink-0">
              {activeNode.tools.map((tool) => (
                <span
                  key={tool}
                  className="font-mono text-[11px] font-semibold bg-[#FFB703]/40 border border-[#18181B] px-2.5 py-0.5"
                >
                  {tool}
                </span>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Responsive Bento Project Grid (Populated dynamically from Resume.pdf) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.map((project, idx) => (
          <ProjectBentoCard
            key={project.id}
            project={project}
            index={idx}
            prefersReducedMotion={prefersReducedMotion}
          />
        ))}
      </div>
    </section>
  );
}
