"use client";

import { motion } from "framer-motion";
import { ArrowRight, Terminal } from "lucide-react";

export function CtaSection() {
  return (
    <section className="relative py-32 px-6 border-t border-border-soft overflow-hidden">
      {/* Glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className="w-[800px] h-[400px] rounded-full blur-3xl opacity-40"
          style={{
            background:
              "radial-gradient(circle, rgba(6, 182, 212, 0.2) 0%, rgba(139, 92, 246, 0.1) 50%, transparent 70%)",
          }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.7 }}
        className="relative max-w-3xl mx-auto text-center"
      >
        <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
          Stop hunting.
          <br />
          <span className="text-gradient">Start building.</span>
        </h2>

        <p className="text-lg text-ink-soft mb-10 max-w-xl mx-auto">
          Install SkillBridge in 60 seconds. Get every AI skill on GitHub, in
          every AI builder you use, with one command.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
          <a
            href="#install"
            className="group inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-brand text-white font-medium text-sm shadow-glow-cyan hover:shadow-glow-violet transition-all hover:scale-[1.02]"
          >
            <Terminal className="w-4 h-4" />
            <span>Install SkillBridge</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </a>
          <a
            href="https://github.com/skillbridge/skillbridge"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg glass text-ink font-medium text-sm hover:bg-surface-elevated transition-colors"
          >
            View on GitHub
          </a>
        </div>

        <p className="text-xs text-ink-muted font-mono">
          Free forever · No credit card · 60-second setup
        </p>
      </motion.div>
    </section>
  );
}
