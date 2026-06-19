"use client";

import { motion } from "framer-motion";

const COMPARISON_ROWS = [
  {
    aspect: "Install a new skill",
    today: "Search GitHub → read README → copy files → format manually → hope it works",
    skillbridge: "Run `npx skillbridge install <name>` — done in 1.4 seconds",
  },
  {
    aspect: "Add skill to a 2nd platform",
    today: "Re-format the skill for the new platform's schema. Re-copy. Re-test.",
    skillbridge: "Already indexed. Run the same command with `--target <env>`.",
  },
  {
    aspect: "Update skill when source repo changes",
    today: "Subscribe to releases manually. Re-do the whole install process on each update.",
    skillbridge: "Auto-detected. One-tap re-sync. Or set auto-update on.",
  },
  {
    aspect: "Discover new skills",
    today: "Browse GitHub trending. Read 50 READMEs. Hope one is actually useful.",
    skillbridge: "Search the curated registry. Filter by tag, platform, stars.",
  },
  {
    aspect: "Maintain skill across 8 platforms",
    today: "Hand-maintain 8 parallel config directories. (ECC literally does this.)",
    skillbridge: "One source. Adapters serialize to each target automatically.",
  },
  {
    aspect: "Time from \"I want this skill\" to \"it's working\"",
    today: "~30 minutes (if you're lucky)",
    skillbridge: "~2 seconds",
  },
];

export function ComparisonSection() {
  return (
    <section className="relative py-32 px-6 border-t border-border-soft bg-bg-soft">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl mb-16"
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="font-mono text-xs uppercase tracking-widest text-cyan">
              / 04 — Comparison
            </span>
            <span className="h-px flex-1 bg-border" />
          </div>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Today vs SkillBridge.
            <br />
            <span className="text-ink-muted italic font-light">The math is brutal.</span>
          </h2>
          <p className="text-lg text-ink-soft">
            We measured what it actually takes to install and maintain a skill
            across multiple AI builders. The numbers below are not exaggerated.
          </p>
        </motion.div>

        {/* Comparison table */}
        <div className="rounded-xl glass overflow-hidden">
          {/* Header */}
          <div className="grid grid-cols-1 md:grid-cols-3 border-b border-border">
            <div className="p-4 md:p-6">
              <div className="text-xs font-mono uppercase tracking-widest text-ink-muted mb-1">
                Aspect
              </div>
            </div>
            <div className="p-4 md:p-6 border-l border-border">
              <div className="text-xs font-mono uppercase tracking-widest text-rose mb-1">
                Today (manual)
              </div>
              <div className="text-sm text-ink-soft">The current state of the art</div>
            </div>
            <div className="p-4 md:p-6 border-l border-border bg-cyan/5">
              <div className="text-xs font-mono uppercase tracking-widest text-cyan mb-1">
                With SkillBridge
              </div>
              <div className="text-sm text-ink-soft">The same workflow, automated</div>
            </div>
          </div>

          {/* Rows */}
          {COMPARISON_ROWS.map((row, i) => (
            <motion.div
              key={row.aspect}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="grid grid-cols-1 md:grid-cols-3 border-b border-border-soft last:border-b-0"
            >
              <div className="p-4 md:p-6">
                <div className="text-sm font-semibold text-ink">{row.aspect}</div>
              </div>
              <div className="p-4 md:p-6 border-l border-border-soft md:border-border">
                <div className="text-sm text-ink-soft">{row.today}</div>
              </div>
              <div className="p-4 md:p-6 border-l border-border-soft md:border-border bg-cyan/5">
                <div className="text-sm text-ink">{row.skillbridge}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
