"use client";

import { motion } from "framer-motion";

const NATIVE_PLATFORMS = [
  { name: "Claude Code", emoji: "🤖", status: "live" },
  { name: "Cursor", emoji: "↗", status: "live" },
  { name: "Codex", emoji: "◇", status: "live" },
  { name: "Windsurf", emoji: "🌊", status: "live" },
  { name: "Cline", emoji: "≡", status: "live" },
  { name: "Continue", emoji: "→", status: "live" },
  { name: "Zed", emoji: "Z", status: "live" },
  { name: "Gemini CLI", emoji: "✦", status: "live" },
  { name: "OpenCode", emoji: "❯", status: "live" },
];

const WEB_PLATFORMS = [
  { name: "Lovable", emoji: "♥", status: "live" },
  { name: "Base44", emoji: "4", status: "live" },
  { name: "v0", emoji: "v", status: "live" },
  { name: "emergent", emoji: "e", status: "live" },
  { name: "Bolt", emoji: "⚡", status: "live" },
  { name: "Replit Agent", emoji: "R", status: "live" },
  { name: "Vercel v0", emoji: "▲", status: "soon" },
];

export function PlatformsSection() {
  return (
    <section id="platforms" className="relative py-32 px-6 border-t border-border-soft">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl mb-16"
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="font-mono text-xs uppercase tracking-widest text-cyan">
              / 05 — Platforms
            </span>
            <span className="h-px flex-1 bg-border" />
          </div>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Works with every
            <br />
            <span className="text-ink-muted italic font-light">AI builder you use.</span>
          </h2>
          <p className="text-lg text-ink-soft">
            Native clients get a live MCP connection. Web-only builders get a
            one-click copy-paste Skill Pack. Either way, the same skill works
            everywhere.
          </p>
        </motion.div>

        {/* Two-column platform grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Native clients */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="glass rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-ink">Native clients</h3>
                <p className="text-xs text-ink-muted mt-1 font-mono">
                  MCP server — live connection
                </p>
              </div>
              <span className="text-xs font-mono px-2 py-1 rounded-full bg-emerald/10 text-emerald border border-emerald/20">
                LIVE
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {NATIVE_PLATFORMS.map((p) => (
                <div
                  key={p.name}
                  className="aspect-square flex flex-col items-center justify-center rounded-lg border border-border-soft hover:border-cyan/40 transition-colors group"
                >
                  <div className="text-2xl mb-1 group-hover:scale-110 transition-transform">
                    {p.emoji}
                  </div>
                  <div className="text-xs text-ink-soft text-center">{p.name}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Web builders */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="glass rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-ink">Web builders</h3>
                <p className="text-xs text-ink-muted mt-1 font-mono">
                  Skill Pack — one-click paste
                </p>
              </div>
              <span className="text-xs font-mono px-2 py-1 rounded-full bg-violet/10 text-violet border border-violet/20">
                COPY-PASTE
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {WEB_PLATFORMS.map((p) => (
                <div
                  key={p.name}
                  className={`aspect-square flex flex-col items-center justify-center rounded-lg border transition-colors group ${
                    p.status === "live"
                      ? "border-border-soft hover:border-violet/40"
                      : "border-dashed border-border opacity-50"
                  }`}
                >
                  <div className="text-2xl mb-1 group-hover:scale-110 transition-transform">
                    {p.emoji}
                  </div>
                  <div className="text-xs text-ink-soft text-center">{p.name}</div>
                  {p.status === "soon" && (
                    <div className="text-[10px] text-ink-muted font-mono mt-0.5">
                      soon
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Note */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center text-xs text-ink-muted mt-8 font-mono"
        >
          Missing a platform? <a href="#" className="text-cyan hover:underline">Request it →</a>
        </motion.p>
      </div>
    </section>
  );
}
