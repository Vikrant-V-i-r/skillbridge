"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";

const CLI_SCENARIOS = [
  {
    label: "Auto-detect",
    command: "npx skillbridge install brainstorming",
    output: [
      { type: "success", text: "Detected: Claude Code (in /Users/you/project)" },
      { type: "success", text: "Found skill: brainstorming (from obra/superpowers, v6.0.2)" },
      { type: "info", text: "Format: SKILL.md → .claude-plugin" },
      { type: "success", text: "Installed to: .claude/skills/brainstorming/" },
      { type: "muted", text: "Done in 1.4s. Restart Claude Code to activate." },
    ],
  },
  {
    label: "Force Lovable",
    command: "npx skillbridge install tdd --target lovable",
    output: [
      { type: "success", text: "Found skill: test-driven-development (obra/superpowers)" },
      { type: "info", text: "Format: system-prompt (Lovable-compatible, 2.1kb)" },
      { type: "warn", text: "Partial coverage — scripts dropped (Lovable can't execute)" },
      { type: "success", text: "Copied to clipboard." },
      { type: "muted", text: "Paste into Lovable → Project Settings → Custom Instructions." },
    ],
  },
  {
    label: "Search",
    command: "npx skillbridge search debugging",
    output: [
      { type: "muted", text: "Searching registry for: \"debugging\"..." },
      { type: "row", text: "  systematic-debugging    obra/superpowers     ★ 4.2k   2d ago" },
      { type: "row", text: "  caveman-debug           JuliusBrussee/caveman ★ 312   1w ago" },
      { type: "row", text: "  ecc-debug-pro           affaan-m/ECC         ★ 18k    3h ago" },
      { type: "muted", text: "3 skills. Run `skillbridge install <name>` to install." },
    ],
  },
  {
    label: "Browse installed",
    command: "npx skillbridge list",
    output: [
      { type: "muted", text: "Skills installed via SkillBridge in this project:" },
      { type: "row", text: "  ✔ brainstorming         claude     2026-06-19" },
      { type: "row", text: "  ✔ test-driven-development claude    2026-06-18" },
      { type: "row", text: "  ✔ systematic-debugging  cursor     2026-06-17" },
      { type: "warn", text: "  ⚠ cavecrew              lovable    re-sync needed" },
      { type: "muted", text: "4 skills. 1 needs re-sync." },
    ],
  },
];

export function CliDemoSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const active = CLI_SCENARIOS[activeIdx]!;

  const handleCopy = () => {
    navigator.clipboard.writeText(active.command).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="install" className="relative py-32 px-6 border-t border-border-soft">
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl mb-12"
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="font-mono text-xs uppercase tracking-widest text-cyan">
              / 03 — CLI
            </span>
            <span className="h-px flex-1 bg-border" />
          </div>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            One command.
            <br />
            <span className="text-ink-muted italic font-light">Any platform.</span>
          </h2>
          <p className="text-lg text-ink-soft">
            The CLI auto-detects your AI builder and writes the skill in the
            right format. No config files. No format conversion. No file
            copying. Just run the command.
          </p>
        </motion.div>

        {/* Scenario tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {CLI_SCENARIOS.map((scenario, i) => (
            <button
              key={scenario.label}
              onClick={() => setActiveIdx(i)}
              className={`px-3 py-1.5 text-xs font-mono rounded-md transition-all ${
                activeIdx === i
                  ? "bg-gradient-brand text-white shadow-glow-cyan"
                  : "glass text-ink-soft hover:text-ink"
              }`}
            >
              {scenario.label}
            </button>
          ))}
        </div>

        {/* Terminal */}
        <motion.div
          key={activeIdx}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="rounded-xl glass overflow-hidden shadow-card"
        >
          {/* Terminal header */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-border-soft">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald/70" />
              </div>
              <span className="ml-2 text-xs font-mono text-ink-muted">
                ~/project — bash
              </span>
            </div>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 text-xs text-ink-muted hover:text-ink transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald" />
                  <span className="text-emerald">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          {/* Terminal body */}
          <div className="px-4 py-4 font-mono text-sm">
            {/* Command line */}
            <div className="flex items-center gap-2 mb-3">
              <Terminal className="w-4 h-4 text-cyan" />
              <span className="text-emerald">$</span>
              <span className="text-ink">{active.command}</span>
            </div>

            {/* Output lines */}
            <div className="space-y-1 text-xs">
              {active.output.map((line, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.1, duration: 0.3 }}
                  className={getOutputClass(line.type)}
                >
                  {line.text}
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Below-terminal info */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {[
            { title: "Zero config", body: "Auto-detects Claude, Cursor, Codex, Windsurf, Cline, Continue, Zed, Gemini, OpenCode." },
            { title: "Universal format", body: "One skill, 16 target formats. Adapters handle the conversion losslessly where possible." },
            { title: "Offline-first", body: "Skills cache locally. Install once, works without internet. Registry sync is optional." },
          ].map((item) => (
            <div key={item.title} className="glass rounded-lg p-4">
              <h4 className="text-sm font-semibold text-ink mb-1">{item.title}</h4>
              <p className="text-xs text-ink-soft leading-relaxed">{item.body}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function getOutputClass(type: string): string {
  switch (type) {
    case "success":
      return "text-emerald";
    case "info":
      return "text-cyan";
    case "warn":
      return "text-amber";
    case "muted":
      return "text-ink-muted";
    case "row":
      return "text-ink-soft";
    default:
      return "text-ink-soft";
  }
}
