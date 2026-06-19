"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";

const TIERS = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "For individuals trying it out",
    features: [
      "Unlimited skill installs",
      "Browse the full registry",
      "5 source repos connected",
      "CLI access (npx skillbridge)",
      "Community support",
    ],
    cta: "Get started",
    highlight: false,
  },
  {
    name: "Pro",
    price: "$9",
    period: "/ month",
    description: "For active builders who want it everywhere",
    features: [
      "Everything in Free, plus:",
      "Unlimited source repos",
      "MCP server connection",
      "Auto-sync on skill updates",
      "Private repo access",
      "Browser extension (Phase 3)",
      "Priority support",
    ],
    cta: "Start Pro trial",
    highlight: true,
  },
  {
    name: "Team",
    price: "$29",
    period: "/ seat / month",
    description: "For teams building together",
    features: [
      "Everything in Pro, plus:",
      "Shared skill collections",
      "Team workspace + roles",
      "SSO (Google, Okta)",
      "Audit log",
      "Custom adapters",
      "Dedicated support",
    ],
    cta: "Contact sales",
    highlight: false,
  },
];

export function PricingSection() {
  return (
    <section id="pricing" className="relative py-32 px-6 border-t border-border-soft bg-bg-soft">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl mx-auto text-center mb-16"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <span className="font-mono text-xs uppercase tracking-widest text-cyan">
              / 06 — Pricing
            </span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Free for individuals.
            <br />
            <span className="text-ink-muted italic font-light">Paid for power.</span>
          </h2>
          <p className="text-lg text-ink-soft">
            The CLI is free forever. Pro adds the live MCP connection, auto-sync,
            and private repo access. Team adds shared workspaces and SSO.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TIERS.map((tier, i) => (
            <motion.div
              key={tier.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className={`relative rounded-xl p-6 ${
                tier.highlight
                  ? "glass border-cyan/40 shadow-glow-cyan"
                  : "glass"
              }`}
            >
              {tier.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-brand text-xs font-mono font-semibold text-white">
                  MOST POPULAR
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-xl font-semibold text-ink mb-1">{tier.name}</h3>
                <p className="text-xs text-ink-soft">{tier.description}</p>
              </div>

              <div className="mb-6">
                <span className="text-4xl font-bold text-ink">{tier.price}</span>
                <span className="text-sm text-ink-muted ml-1">{tier.period}</span>
              </div>

              <a
                href="#"
                className={`block text-center py-2.5 rounded-lg text-sm font-medium transition-all mb-6 ${
                  tier.highlight
                    ? "bg-gradient-brand text-white shadow-glow-cyan hover:scale-[1.02]"
                    : "glass text-ink hover:bg-surface-elevated"
                }`}
              >
                {tier.cta}
              </a>

              <ul className="space-y-2.5">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-ink-soft">
                    <Check className="w-4 h-4 text-cyan flex-shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
