"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

const STEPS = [
  {
    num: "01",
    title: "Install once",
    description:
      "Run `npx skillbridge` in any project. The CLI auto-detects your AI builder (Claude, Cursor, Codex, Lovable, v0, Base44, emergent — all of them).",
    code: "$ npx skillbridge install brainstorming",
  },
  {
    num: "02",
    title: "Browse the registry",
    description:
      "12,847 skills indexed from 2,103 GitHub repos. Search by name, tag, or use case. New repos show up within hours of being pushed.",
    code: "$ skillbridge search debugging",
  },
  {
    num: "03",
    title: "Install any skill",
    description:
      "One command. SkillBridge normalizes the skill to your target's native format and writes it to the right place. No manual file copies. No format conversion.",
    code: "$ skillbridge install systematic-debugging",
  },
  {
    num: "04",
    title: "Stay live",
    description:
      "When a skill updates on GitHub, SkillBridge sees it. Optional auto-sync keeps your installed skills current — or get a one-tap 'update available' badge.",
    code: "$ skillbridge list --updates",
  },
];

export function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Sticky progress line that fills as you scroll through this section
  const lineHeight = useTransform(scrollYProgress, [0.1, 0.9], ["0%", "100%"]);

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="relative py-32 px-6 border-t border-border-soft bg-bg-soft"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl mb-20"
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="font-mono text-xs uppercase tracking-widest text-cyan">
              / 02 — Workflow
            </span>
            <span className="h-px flex-1 bg-border" />
          </div>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Four steps.
            <br />
            <span className="text-ink-muted italic font-light">Two minutes total.</span>
          </h2>
          <p className="text-lg text-ink-soft">
            From zero to a fully-stocked AI builder in less time than it takes to
            find a single skill on GitHub the old way.
          </p>
        </motion.div>

        {/* Steps with sticky progress line */}
        <div className="relative pl-12 md:pl-20">
          {/* Vertical track */}
          <div className="absolute left-4 md:left-8 top-0 bottom-0 w-px bg-border">
            <motion.div
              style={{ height: lineHeight }}
              className="absolute top-0 left-0 right-0 bg-gradient-brand"
            />
          </div>

          {/* Steps */}
          <div className="space-y-16">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, delay: i * 0.05 }}
                className="relative"
              >
                {/* Number circle */}
                <div className="absolute -left-12 md:-left-20 top-0 flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full bg-bg border-2 border-cyan flex items-center justify-center font-mono text-xs font-bold text-cyan">
                    {step.num}
                  </div>
                </div>

                {/* Content */}
                <div className="glass rounded-xl p-6 max-w-3xl">
                  <h3 className="text-xl font-semibold text-ink mb-2">
                    {step.title}
                  </h3>
                  <p className="text-ink-soft text-sm leading-relaxed mb-4">
                    {step.description}
                  </p>
                  <div className="rounded-lg bg-bg p-3 font-mono text-xs text-ink-soft border border-border-soft">
                    <span className="text-emerald">$</span>{" "}
                    <span className="text-ink">{step.code.replace("$ ", "")}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
