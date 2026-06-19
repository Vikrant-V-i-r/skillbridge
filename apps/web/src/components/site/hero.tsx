"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowRight, Terminal, Sparkles } from "lucide-react";

export function HeroSection() {
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  // Parallax: hero content fades + moves up as you scroll
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const glowScale = useTransform(scrollYProgress, [0, 1], [1, 1.4]);
  const glowOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center"
    >
      {/* Background layers */}
      <div className="absolute inset-0 bg-grid bg-grid-fade" />

      {/* Radial gradient glow (animated) */}
      <motion.div
        style={{
          scale: glowScale,
          opacity: glowOpacity,
        }}
        className="absolute inset-0"
      >
        <div
          className="absolute left-1/2 top-0 -translate-x-1/2 w-[1200px] h-[600px] rounded-full opacity-60 blur-3xl animate-pulse-glow"
          style={{
            background:
              "radial-gradient(circle, rgba(6, 182, 212, 0.25) 0%, rgba(139, 92, 246, 0.15) 40%, transparent 70%)",
          }}
        />
      </motion.div>

      {/* Floating orbs */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-2 h-2 rounded-full bg-cyan"
        animate={{ y: [0, -30, 0], opacity: [0.3, 0.8, 0.3] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-1/3 right-1/4 w-1 h-1 rounded-full bg-violet"
        animate={{ y: [0, 40, 0], opacity: [0.2, 0.6, 0.2] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      />
      <motion.div
        className="absolute bottom-1/3 left-1/3 w-1.5 h-1.5 rounded-full bg-cyan"
        animate={{ y: [0, -20, 0], opacity: [0.4, 0.9, 0.4] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      />

      {/* Main content */}
      <motion.div
        style={{ opacity: heroOpacity, y: heroY }}
        className="relative z-10 max-w-5xl mx-auto px-6 text-center"
      >
        {/* Pill badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center gap-2 px-3 py-1.5 mb-8 rounded-full glass text-xs font-mono uppercase tracking-widest text-ink-soft"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald" />
          </span>
          <span>Live · indexing 12,847 skills across 2,103 repos</span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[0.95] mb-6"
        >
          <span className="block">Why install skills</span>
          <span className="block text-ink-muted italic font-light">one by one?</span>
          <span className="block mt-2">
            <span className="text-gradient">Connect SkillBridge</span>
            <span className="text-ink"> once.</span>
          </span>
        </motion.h1>

        {/* Subhead */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl mx-auto text-lg md:text-xl text-ink-soft leading-relaxed mb-10"
        >
          The live index of every AI skill on GitHub. Crawl. Normalize. Install any
          of them into <span className="text-ink font-medium">any AI builder</span>{" "}
          with one command. Claude, Cursor, Lovable, v0, Base44, emergent — all of
          them.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-12"
        >
          <a
            href="#install"
            className="group relative inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-brand text-white font-medium text-sm shadow-glow-cyan hover:shadow-glow-violet transition-all duration-300 hover:scale-[1.02]"
          >
            <Terminal className="w-4 h-4" />
            <span>Install SkillBridge</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </a>
          <a
            href="#how-it-works"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg glass text-ink font-medium text-sm hover:bg-surface-elevated transition-colors"
          >
            <Sparkles className="w-4 h-4 text-cyan" />
            <span>See how it works</span>
          </a>
        </motion.div>

        {/* Install command preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-xl mx-auto"
        >
          <div className="relative rounded-xl glass overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border-soft">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald/70" />
              </div>
              <span className="ml-2 text-xs font-mono text-ink-muted">bash</span>
            </div>
            <div className="px-4 py-4 text-left font-mono text-sm">
              <div className="flex items-center gap-2">
                <span className="text-emerald">$</span>
                <span className="text-ink-soft">npx</span>
                <span className="text-ink">skillbridge</span>
                <span className="text-cyan">install</span>
                <span className="text-violet">brainstorming</span>
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.8, repeat: Infinity, repeatType: "reverse" }}
                  className="inline-block w-2 h-4 bg-cyan ml-1"
                />
              </div>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5, duration: 0.4 }}
                className="mt-3 space-y-1 text-xs"
              >
                <div className="text-emerald">✔ Detected: Claude Code</div>
                <div className="text-emerald">✔ Found: brainstorming (obra/superpowers)</div>
                <div className="text-emerald">✔ Installed to .claude/skills/</div>
                <div className="text-ink-muted">Done in 1.4s</div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        style={{ opacity: heroOpacity }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="flex flex-col items-center gap-2 text-ink-muted"
        >
          <span className="text-xs font-mono uppercase tracking-widest">Scroll</span>
          <svg width="14" height="20" viewBox="0 0 14 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M7 1V19M7 19L13 13M7 19L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </motion.div>
      </motion.div>
    </section>
  );
}
