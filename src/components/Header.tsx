"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";

interface HeaderProps {
  resumePath?: string;
}

const NAV_LINKS = [
  { href: "/", label: "00 // Home" },
  { href: "/twin", label: "01 // Twin" },
  { href: "/builds", label: "02 // Builds" },
  { href: "/experience", label: "03 // Experience" },
];

export default function Header({ resumePath = "/Resume.pdf" }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();

  return (
    <header className="sticky top-0 z-50 w-full bg-[#FAF8F5]/95 backdrop-blur-sm border-b-[2.5px] border-[#18181B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-[72px] flex items-center justify-between gap-3">
        {/* Left: Brand Badge */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="inline-flex items-center gap-2 bg-[#FFB703] px-3.5 min-h-[44px] border-[2.5px] border-[#18181B] shadow-[3px_3px_0px_#18181B] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-transform shrink-0"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-[#00B4D8] border border-[#18181B]" />
          <span className="font-display font-bold text-base sm:text-lg tracking-tight text-[#18181B]">
            LAKSHYA.AI
          </span>
        </Link>

        {/* Center: Desktop Route Navigation */}
        <nav className="hidden md:flex items-center gap-2 lg:gap-4" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative px-3 min-h-[44px] inline-flex items-center font-mono text-xs font-bold tracking-tight transition-colors ${
                  isActive
                    ? "text-[#18181B]"
                    : "text-[#18181B]/75 hover:text-[#18181B]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={prefersReducedMotion ? undefined : "activeNavPill"}
                    transition={{ type: "spring", stiffness: 120, damping: 16 }}
                    className="absolute inset-x-0 top-1.5 bottom-1.5 bg-[#00B4D8]/30 border-[2px] border-[#18181B] -z-10"
                  />
                )}
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right: Unified Resume CTA + Mobile Menu Button */}
        <div className="flex items-center gap-2.5">
          <a
            href={resumePath}
            target="_blank"
            rel="noopener noreferrer"
            className="sketch-btn bg-[#18181B] text-[#FAF8F5] hover:bg-[#00B4D8] hover:text-[#18181B] px-3.5 sm:px-4 min-h-[44px] font-mono text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
          >
            <span>Resume.pdf</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center bg-white border-[2.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Hamburger Drawer (< 768px) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 130, damping: 18 }}
            className="md:hidden overflow-hidden border-t-[2.5px] border-[#18181B] bg-[#FAF8F5]"
          >
            <nav className="px-4 py-4 grid grid-cols-1 gap-2.5" aria-label="Mobile Navigation">
              {NAV_LINKS.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`min-h-[44px] px-4 flex items-center justify-between font-mono text-sm font-bold border-[2.5px] border-[#18181B] shadow-[3px_3px_0px_#18181B] ${
                      isActive ? "bg-[#00B4D8]" : "bg-white"
                    }`}
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
