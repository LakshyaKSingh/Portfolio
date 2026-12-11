"use client";

import React, { useRef, useState } from "react";
import { motion, useScroll, useSpring, useReducedMotion } from "motion/react";
import {
  Award,
  BadgeCheck,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Github,
  Layers,
  Linkedin,
  Mail,
} from "lucide-react";
import type { StackCategory, TimelineStop } from "@/lib/resume-profile";

interface ExperienceSectionProps {
  timeline: TimelineStop[];
  stackCategories: StackCategory[];
  certifications: string[];
  email: string;
  github: string;
  linkedin: string;
  resumePath: string;
  resumeFilename: string;
}

export default function ExperienceSection({
  timeline,
  stackCategories,
  certifications,
  email,
  github,
  linkedin,
  resumePath,
  resumeFilename,
}: ExperienceSectionProps) {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const [copied, setCopied] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 80%", "end 70%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 20,
    restDelta: 0.001,
  });

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-16 space-y-16">
      {/* Section 1: Self-Drawing Vertical Ink Timeline (From Resume.pdf) */}
      <section className="space-y-10">
        <div className="space-y-2">
          <span className="font-mono text-xs font-bold uppercase tracking-widest bg-[#00B4D8] border-[2px] border-[#18181B] px-3 py-1 shadow-[2px_2px_0px_#18181B] inline-block">
            03 // TRACK RECORD &amp; EXPERIENCE
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-[#18181B]">
            Experience &amp; Credentials
          </h1>
          <p className="font-sans text-sm sm:text-base text-[#18181B]/80 max-w-2xl">
            Experience, leadership achievements, and education synced dynamically from{" "}
            <code className="font-mono text-xs bg-white border border-[#18181B] px-1.5 py-0.5">
              Resume.pdf
            </code>
            .
          </p>
        </div>

        <div ref={timelineRef} className="relative pl-9 sm:pl-12 md:pl-0">
          <div
            className="absolute left-3.5 sm:left-5 md:left-1/2 top-0 bottom-0 w-[3px] -translate-x-1/2 border-l-[3px] border-dashed border-[#18181B]/25"
            aria-hidden="true"
          />

          <svg
            className="absolute left-3.5 sm:left-5 md:left-1/2 top-0 h-full w-6 -translate-x-1/2 pointer-events-none overflow-visible"
            viewBox="0 0 24 1000"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <motion.path
              d="M 12 0 Q 20 125 12 250 T 12 500 T 12 750 T 12 1000"
              fill="none"
              stroke="#18181B"
              strokeWidth="4"
              strokeLinecap="round"
              style={prefersReducedMotion ? undefined : { pathLength: smoothProgress }}
            />
            <motion.path
              d="M 12 0 Q 20 125 12 250 T 12 500 T 12 750 T 12 1000"
              fill="none"
              stroke="#00B4D8"
              strokeWidth="2"
              strokeLinecap="round"
              style={prefersReducedMotion ? undefined : { pathLength: smoothProgress }}
            />
          </svg>

          <div className="space-y-8 sm:space-y-12">
            {timeline.map((stop, idx) => {
              const isLeft = idx % 2 === 0;
              const isCyan = stop.accent === "cyan";

              return (
                <motion.div
                  key={stop.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ type: "spring", stiffness: 100, damping: 16 }}
                  className="relative grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 items-center"
                >
                  <div
                    className={`absolute -left-5.5 sm:-left-7 md:left-1/2 top-6 md:top-1/2 -translate-x-1/2 md:-translate-y-1/2 w-6 h-6 border-[2.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] z-10 flex items-center justify-center ${
                      isCyan ? "bg-[#00B4D8]" : "bg-[#FFB703]"
                    }`}
                  >
                    <span className="w-2 h-2 bg-[#18181B]" />
                  </div>

                  <div className={isLeft ? "md:col-start-1" : "md:col-start-2"}>
                    <div className="sketch-card-lg bg-white p-5 sm:p-6 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`font-mono text-xs font-bold px-2.5 py-1 border-[2px] border-[#18181B] ${
                            isCyan ? "bg-[#00B4D8]" : "bg-[#FFB703]"
                          }`}
                        >
                          {stop.period}
                        </span>
                        <span className="font-mono text-xs font-semibold text-[#18181B]/75 inline-flex items-center gap-1">
                          <Award className="w-3.5 h-3.5" />
                          {stop.organization}
                        </span>
                      </div>

                      <h2 className="font-display font-bold text-xl sm:text-2xl text-[#18181B]">
                        {stop.title}
                      </h2>

                      <p className="font-sans text-sm leading-relaxed text-[#18181B]/85">
                        {stop.description}
                      </p>

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t-[2px] border-dashed border-[#18181B]/20">
                        <span className="font-hand text-xl font-bold text-[#18181B] inline-flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-[#00B4D8]" />
                          {stop.highlight}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {stop.tags.map((tag) => (
                            <span
                              key={tag}
                              className="font-mono text-[10px] font-semibold bg-[#FAF8F5] border border-[#18181B] px-2 py-0.5"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`hidden md:flex ${
                      isLeft
                        ? "md:col-start-2 justify-start pl-4"
                        : "md:col-start-1 md:row-start-1 justify-end pr-4"
                    }`}
                  >
                    <div className="inline-flex items-center bg-[#FAF8F5] border-[2px] border-dashed border-[#18181B]/40 px-4 py-2">
                      <span className="font-hand text-2xl font-bold text-[#18181B]/80">
                        {isLeft ? "← " : ""}
                        {stop.highlight}
                        {!isLeft ? " →" : ""}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 2: Unified Tech Stack Bento Box (Parsed from Resume.pdf) */}
      <section className="space-y-6">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#00B4D8]" />
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#18181B]">
            Technical Skills
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stackCategories.map((category, idx) => (
            <motion.div
              key={`${category.id}-${idx}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ type: "spring", stiffness: 110, damping: 16, delay: idx * 0.05 }}
              className="sketch-card-lg bg-white p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-lg text-[#18181B]">
                  {category.title}
                </h3>
                <span
                  className={`w-3 h-3 border-[2px] border-[#18181B] ${
                    category.accent === "cyan" ? "bg-[#00B4D8]" : "bg-[#FFB703]"
                  }`}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {category.items.map((item) => (
                  <span
                    key={item}
                    className="font-mono text-xs font-semibold bg-[#FAF8F5] border-[2px] border-[#18181B] px-3 py-1.5 shadow-[2px_2px_0px_#18181B]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Certifications Strip (when listed in Resume.pdf) */}
        {certifications.length > 0 && (
          <div className="sketch-card bg-white p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#18181B]">
              <BadgeCheck className="w-4 h-4 text-[#00B4D8]" />
              <span>Certifications</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {certifications.map((cert) => (
                <span
                  key={cert}
                  className="font-sans text-xs sm:text-sm font-medium bg-[#FAF8F5] border-[2px] border-[#18181B] px-3 py-1.5"
                >
                  {cert}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Section 3: Direct Contact & Unified Resume Card */}
      <section className="sketch-card-lg bg-white p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="space-y-2">
              <span className="font-mono text-xs font-bold uppercase bg-[#FFB703] border-[2px] border-[#18181B] px-2.5 py-1 inline-block">
                Direct Contact &amp; Resume
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-4xl text-[#18181B]">
                Let&apos;s Build Reliable AI &amp; Data Systems
              </h2>
              <p className="font-sans text-sm sm:text-base text-[#18181B]/80 max-w-xl">
                Download the latest resume PDF directly or reach out by email.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={resumePath}
                download={resumeFilename}
                className="sketch-btn bg-[#00B4D8] text-[#18181B] px-5 min-h-[48px] font-display font-bold text-sm sm:text-base inline-flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Download Unified Resume.pdf</span>
              </a>

              <a
                href={github}
                target="_blank"
                rel="noopener noreferrer"
                className="sketch-btn bg-white hover:bg-[#FAF8F5] px-4 min-h-[48px] font-mono text-xs font-bold inline-flex items-center gap-2"
              >
                <Github className="w-4 h-4" />
                <span>GitHub</span>
              </a>

              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="sketch-btn bg-white hover:bg-[#FAF8F5] px-4 min-h-[48px] font-mono text-xs font-bold inline-flex items-center gap-2"
              >
                <Linkedin className="w-4 h-4" />
                <span>LinkedIn</span>
              </a>
            </div>

            <div className="inline-flex flex-wrap items-stretch bg-[#FAF8F5] border-[2.5px] border-[#18181B] shadow-[4px_4px_0px_#18181B] max-w-full">
              <a
                href={`mailto:${email}`}
                className="px-4 min-h-[48px] flex items-center gap-2 font-mono text-xs sm:text-sm font-semibold text-[#18181B] break-all"
              >
                <Mail className="w-4 h-4 text-[#00B4D8] shrink-0" />
                <span>{email}</span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className={`px-4 min-h-[48px] border-l-[2.5px] border-[#18181B] font-mono text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                  copied ? "bg-[#00B4D8]" : "bg-[#FFB703] hover:bg-[#00B4D8]"
                }`}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? "Copied!" : "Copy Email"}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 flex justify-center">
            <div className="w-full max-w-[260px] aspect-square bg-[#FAF8F5] border-[2.5px] border-[#18181B] shadow-[4px_4px_0px_#18181B] p-4 flex items-center justify-center">
              <img
                src="/assets/avatar-done.png"
                alt="Lakshya ready to collaborate"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
