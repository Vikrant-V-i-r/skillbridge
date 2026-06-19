"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Github } from "lucide-react";

const NAV_LINKS = [
  { label: "Skills", href: "#skills" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Platforms", href: "#platforms" },
  { label: "Pricing", href: "#pricing" },
  { label: "Docs", href: "#docs" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? "glass border-b border-border-soft" : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <a href="/" className="flex items-center gap-2 group">
            <div className="relative w-7 h-7 rounded-md bg-gradient-brand flex items-center justify-center shadow-glow-cyan group-hover:shadow-glow-violet transition-shadow">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M3 4L8 1L13 4V10L8 13L3 10V4Z"
                  stroke="white"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path d="M8 1V13" stroke="white" strokeWidth="1.5" />
              </svg>
            </div>
            <span className="font-semibold text-ink tracking-tight">SkillBridge</span>
            <span className="hidden sm:inline-block text-[10px] font-mono text-ink-muted px-1.5 py-0.5 rounded border border-border-soft">
              v0.1
            </span>
          </a>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="px-3 py-1.5 text-sm text-ink-soft hover:text-ink transition-colors rounded-md hover:bg-surface"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <a
              href="https://github.com/skillbridge/skillbridge"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-ink-soft hover:text-ink transition-colors rounded-md hover:bg-surface"
            >
              <Github className="w-4 h-4" />
              <span>Star</span>
            </a>
            <a
              href="#install"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-gradient-brand rounded-md shadow-glow-cyan hover:scale-[1.02] transition-transform"
            >
              Get started
            </a>
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-1.5 text-ink-soft hover:text-ink"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 md:hidden bg-bg/95 backdrop-blur-xl"
          >
            <div className="flex items-center justify-between px-6 h-16">
              <span className="font-semibold">Menu</span>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1.5 text-ink-soft"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="px-6 py-4 flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-3 text-lg text-ink-soft hover:text-ink border-b border-border-soft"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
