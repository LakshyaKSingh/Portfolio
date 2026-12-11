"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail } from "lucide-react";

interface FooterSectionProps {
  name: string;
  subtitle: string;
  email: string;
  github: string;
  linkedin: string;
  resumePath: string;
  resumeFilename: string;
}

export default function FooterSection({
  name,
  subtitle,
  email,
  github,
  linkedin,
  resumePath,
  resumeFilename,
}: FooterSectionProps) {
  const [copied, setCopied] = useState(false);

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
    <footer className="border-t-[2.5px] border-[#18181B] bg-white/85 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Left Identity & Route Links */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-display font-bold text-lg text-[#18181B]">
                {name}
              </span>
              <span className="font-mono text-xs bg-[#FAF8F5] border-[2px] border-[#18181B] px-2.5 py-1">
                {subtitle}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 font-mono text-xs font-semibold">
              <Link href="/" className="min-h-[44px] inline-flex items-center hover:text-[#00B4D8]">
                00 // Home
              </Link>
              <Link href="/twin" className="min-h-[44px] inline-flex items-center hover:text-[#00B4D8]">
                01 // AI Twin
              </Link>
              <Link href="/builds" className="min-h-[44px] inline-flex items-center hover:text-[#00B4D8]">
                02 // Builds
              </Link>
              <Link href="/experience" className="min-h-[44px] inline-flex items-center hover:text-[#00B4D8]">
                03 // Experience
              </Link>
            </div>
          </div>

          {/* Right Contact + Unified Resume */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-stretch bg-[#FAF8F5] border-[2.5px] border-[#18181B] shadow-[3px_3px_0px_#18181B] min-h-[44px]">
              <a
                href={`mailto:${email}`}
                className="px-3 flex items-center gap-1.5 font-mono text-xs font-semibold text-[#18181B] hover:text-[#00B4D8]"
              >
                <Mail className="w-3.5 h-3.5 text-[#00B4D8] shrink-0" />
                <span className="truncate max-w-[200px] sm:max-w-none">{email}</span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className={`px-3 min-h-[44px] border-l-[2.5px] border-[#18181B] font-mono text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                  copied ? "bg-[#00B4D8]" : "bg-[#FFB703] hover:bg-[#00B4D8]"
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>

            <a
              href={github}
              target="_blank"
              rel="noopener noreferrer"
              className="sketch-btn bg-white hover:bg-[#00B4D8] px-3.5 min-h-[44px] font-mono text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Github className="w-4 h-4" />
              <span>GitHub</span>
            </a>

            <a
              href={linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="sketch-btn bg-white hover:bg-[#00B4D8] px-3.5 min-h-[44px] font-mono text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Linkedin className="w-4 h-4" />
              <span>LinkedIn</span>
            </a>

            <a
              href={resumePath}
              download={resumeFilename}
              className="sketch-btn bg-[#18181B] text-[#FAF8F5] hover:bg-[#FFB703] hover:text-[#18181B] px-4 min-h-[44px] font-mono text-xs font-bold inline-flex items-center gap-1.5"
            >
              <span>Resume.pdf</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="pt-4 border-t-[2px] border-dashed border-[#18181B]/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 font-mono text-xs text-[#18181B]/70">
          <span>© 2026 {name}</span>
          <span>Live Resume-Driven Portfolio • Next.js App Router</span>
        </div>
      </div>
    </footer>
  );
}
