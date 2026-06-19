import { Github, Twitter } from "lucide-react";

const FOOTER_LINKS = [
  {
    title: "Product",
    links: [
      { label: "Skills", href: "#" },
      { label: "Pricing", href: "#pricing" },
      { label: "Platforms", href: "#platforms" },
      { label: "Changelog", href: "#" },
    ],
  },
  {
    title: "Developers",
    links: [
      { label: "Documentation", href: "#" },
      { label: "CLI reference", href: "#" },
      { label: "API", href: "#" },
      { label: "Adapters", href: "#" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Blog", href: "#" },
      { label: "Careers", href: "#" },
      { label: "Contact", href: "#" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "#" },
      { label: "Terms", href: "#" },
      { label: "Security", href: "#" },
      { label: "Trust Center", href: "#" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative border-t border-border-soft bg-bg">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8">
          {/* Brand */}
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-md bg-gradient-brand flex items-center justify-center">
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
            </div>
            <p className="text-sm text-ink-soft max-w-xs mb-4">
              The live index of every AI skill on GitHub. One command installs
              any skill into any AI builder.
            </p>
            <div className="flex gap-2">
              <a
                href="https://github.com/skillbridge/skillbridge"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-md glass text-ink-soft hover:text-ink transition-colors"
                aria-label="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="https://twitter.com/skillbridge"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-md glass text-ink-soft hover:text-ink transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Link columns */}
          {FOOTER_LINKS.map((col) => (
            <div key={col.title}>
              <h4 className="text-xs font-mono uppercase tracking-widest text-ink-muted mb-3">
                {col.title}
              </h4>
              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-ink-soft hover:text-ink transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-6 border-t border-border-soft flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-ink-muted font-mono">
            © 2026 SkillBridge. MIT licensed.
          </p>
          <p className="text-xs text-ink-muted font-mono">
            Built for builders, by builders.
          </p>
        </div>
      </div>
    </footer>
  );
}
