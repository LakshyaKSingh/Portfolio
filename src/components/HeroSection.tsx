"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  GraduationCap,
  RotateCcw,
} from "lucide-react";

interface HeroSectionProps {
  name: string;
  subtitle: string;
  summary: string;
  primaryHighlight: string;
  secondaryHighlight: string;
}

export default function HeroSection({
  name,
  subtitle,
  summary,
  primaryHighlight,
  secondaryHighlight,
}: HeroSectionProps) {
  const [videoFinished, setVideoFinished] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const showStaticWaving = videoFinished || Boolean(prefersReducedMotion);

  const nameParts = name.trim().split(/\s+/);
  const lastName = nameParts.length > 1 ? nameParts.pop() : "";
  const firstNames = nameParts.join(" ");

  const handleReplayIntro = () => {
    setVideoFinished(false);
    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => {
          setVideoFinished(true);
        });
      }
    }, 60);
  };

  useEffect(() => {
    if (videoRef.current && !showStaticWaving) {
      videoRef.current.play().catch(() => {
        setVideoFinished(true);
      });
    }
  }, [showStaticWaving]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 py-12 sm:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
        {/* Left Column: High-Signal Engineering Intro (Driven by Resume.pdf) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 100, damping: 16 }}
          className="space-y-6"
        >
          <div className="space-y-3">
            <h1 className="font-display font-bold text-4xl sm:text-5xl xl:text-6xl leading-[1.02] tracking-tight text-[#18181B]">
              {firstNames}{" "}
              {lastName && (
                <span className="relative inline-block">
                  {lastName}
                  <svg
                    viewBox="0 0 220 14"
                    className="w-full h-3.5 -mt-1 text-[#00B4D8]"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 10C48 3 130 2 217 9"
                      stroke="currentColor"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              )}
            </h1>

            <p className="font-hand text-2xl sm:text-3xl font-bold text-[#18181B] bg-[#00B4D8]/15 px-3 py-1 border-l-4 border-[#00B4D8] inline-block">
              {subtitle}
            </p>
          </div>

          <p className="font-sans text-base sm:text-lg leading-relaxed text-[#18181B]/85 max-w-xl">
            {summary}
          </p>

          {/* 2 Clean Highlight Pills */}
          <div className="flex flex-col sm:flex-row flex-wrap gap-3">
            <div className="sketch-card px-4 py-2.5 flex items-center gap-2.5">
              <div className="w-7 h-7 bg-[#00B4D8] border-2 border-[#18181B] flex items-center justify-center shrink-0">
                <Briefcase className="w-3.5 h-3.5 text-[#18181B]" />
              </div>
              <span className="font-mono text-xs sm:text-[13px] font-semibold text-[#18181B]">
                {primaryHighlight}
              </span>
            </div>

            <div className="sketch-card px-4 py-2.5 flex items-center gap-2.5">
              <div className="w-7 h-7 bg-[#FFB703] border-2 border-[#18181B] flex items-center justify-center shrink-0">
                <GraduationCap className="w-3.5 h-3.5 text-[#18181B]" />
              </div>
              <span className="font-mono text-xs sm:text-[13px] font-semibold text-[#18181B]">
                {secondaryHighlight}
              </span>
            </div>
          </div>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/twin"
              className="sketch-btn bg-[#00B4D8] text-[#18181B] font-display font-bold text-base px-6 min-h-[48px] inline-flex items-center gap-2"
            >
              <span>Talk to My AI Twin</span>
              <ArrowUpRight className="w-5 h-5 stroke-[2.5]" />
            </Link>

            <Link
              href="/builds"
              className="sketch-btn bg-[#FFB703] text-[#18181B] font-display font-bold text-base px-6 min-h-[48px] inline-flex items-center gap-2"
            >
              <span>Explore Builds</span>
              <ArrowRight className="w-5 h-5 stroke-[2.5]" />
            </Link>
          </div>
        </motion.div>

        {/* Right Column: Clean Comic Frame (Intro.mp4 -> avatar-waving.png) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 100, damping: 16, delay: 0.05 }}
          className="w-full max-w-[460px] mx-auto"
        >
          <div className="sketch-card-lg relative overflow-hidden bg-white aspect-square">
            <AnimatePresence mode="wait">
              {!showStaticWaving ? (
                <motion.div
                  key="intro-video"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="w-full h-full flex items-center justify-center bg-white"
                >
                  <video
                    ref={videoRef}
                    src="/assets/Intro.mp4"
                    autoPlay
                    muted
                    playsInline
                    onEnded={() => setVideoFinished(true)}
                    className="w-full h-full object-contain"
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="avatar-waving"
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: "spring", stiffness: 100, damping: 15 }}
                  className="w-full h-full flex items-center justify-center bg-white p-4"
                >
                  <img
                    src="/assets/avatar-waving.png"
                    alt={`${name} waving hello`}
                    className="w-full h-full object-contain"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {showStaticWaving && !prefersReducedMotion && (
              <button
                type="button"
                onClick={handleReplayIntro}
                aria-label="Replay intro animation"
                className="absolute top-3 right-3 z-20 min-h-[44px] px-3 bg-[#FAF8F5]/95 hover:bg-[#00B4D8] border-[2px] border-[#18181B] shadow-[2px_2px_0px_#18181B] font-mono text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay</span>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
