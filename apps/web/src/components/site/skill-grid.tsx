"use client";

import { motion } from "framer-motion";
import { useRef } from "react";
import { useInView } from "framer-motion";

const SKILLS = [
  { name: "brainstorming", repo: "obra/superpowers", stars: 4200, tags: ["planning", "design"] },
  { name: "test-driven-development", repo: "obra/superpowers", stars: 4180, tags: ["testing", "tdd"] },
  { name: "systematic-debugging", repo: "obra/superpowers", stars: 4150, tags: ["debugging"] },
  { name: "writing-plans", repo: "obra/superpowers", stars: 4100, tags: ["planning"] },
  { name: "code-reviewer", repo: "affaan-m/ECC", stars: 18200, tags: ["review", "quality"] },
  { name: "security-reviewer", repo: "affaan-m/ECC", stars: 17950, tags: ["security"] },
  { name: "architect", repo: "affaan-m/ECC", stars: 17800, tags: ["architecture"] },
  { name: "cavecrew", repo: "JuliusBrussee/caveman", stars: 312, tags: ["agents"] },
  { name: "caveman-review", repo: "JuliusBrussee/caveman", stars: 305, tags: ["review"] },
  { name: "caveman-commit", repo: "JuliusBrussee/caveman", stars: 298, tags: ["git"] },
];

export function SkillGridSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, margin: "-100px" });

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="relative py-32 px-6 border-t border-border-soft"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="max-w-2xl mb-16"
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="font-mono text-xs uppercase tracking-widest text-cyan">
              / 01 — Registry
            </span>
            <span className="h-px flex-1 bg-border" />
          </div>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Every skill on GitHub.
            <br />
            <span className="text-ink-muted italic font-light">Indexed and live.</span>
          </h2>
          <p className="text-lg text-ink-soft">
            We crawl, parse, and normalize skill repos continuously. New repos
            show up here within hours of being pushed. No more manual
            searching. No more copy-pasting from random READMEs.
          </p>
        </motion.div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
          {[
            { num: "12,847", label: "Skills indexed" },
            { num: "2,103", label: "Source repos" },
            { num: "16", label: "Target platforms" },
            { num: "4h", label: "Avg discovery lag" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.1 + i * 0.05 }}
              className="glass rounded-xl p-5"
            >
              <div className="text-3xl md:text-4xl font-bold text-gradient">
                {stat.num}
              </div>
              <div className="text-xs text-ink-muted mt-1 uppercase tracking-widest font-mono">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Skill grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SKILLS.map((skill, i) => (
            <motion.div
              key={`${skill.repo}/${skill.name}`}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: 0.3 + i * 0.04 }}
              whileHover={{ y: -2 }}
              className="group glass rounded-xl p-5 hover:border-cyan/40 transition-colors cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <h3 className="font-mono text-sm text-ink font-medium group-hover:text-cyan transition-colors">
                  {skill.name}
                </h3>
                <div className="flex items-center gap-1 text-xs text-ink-muted">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
                  </svg>
                  <span>{(skill.stars / 1000).toFixed(1)}k</span>
                </div>
              </div>
              <div className="text-xs text-ink-muted mb-3 font-mono">
                {skill.repo}
              </div>
              <div className="flex flex-wrap gap-1">
                {skill.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-surface-elevated text-ink-soft border border-border-soft"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Browse all CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.5, delay: 0.8 }}
          className="mt-12 text-center"
        >
          <a
            href="#"
            className="inline-flex items-center gap-2 text-sm text-ink-soft hover:text-ink transition-colors"
          >
            <span>Browse all 12,847 skills</span>
            <span className="text-cyan">→</span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
