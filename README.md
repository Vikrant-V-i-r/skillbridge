<div align="center">

# SkillBridge

**The live index of every AI skill on GitHub.**

Crawl. Normalize. Install any skill into any AI builder with one command.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![Bun](https://img.shields.io/badge/Bun-1.3-000000?logo=bun&logoColor=white)](https://bun.sh/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

</div>

---

## Why SkillBridge?

Every AI builder platform speaks a different skill format. Claude Code uses `SKILL.md`. Cursor uses `.cursor/rules/*.mdc`. Codex uses `plugin.json`. Lovable, Base44, v0, emergent — they take a pasted system prompt. None of them interoperate.

Today, skill authors hand-maintain parallel config directories for each platform. ECC literally maintains 12+ directories. Superpowers ships 6 different plugin manifests. Every new AI builder adds another incompatible format to the pile.

**SkillBridge fixes this.** One normalized schema. One crawler. One CLI. Every skill, every platform, one command.

```bash
$ npx skillbridge install brainstorming

✔ Detected: Claude Code
✔ Found skill: brainstorming (obra/superpowers)
✔ Installed to .claude/skills/brainstorming/

Done in 1.4s.
```

## Architecture

```
skillbridge/
├── apps/
│   ├── web/          # Next.js 15 landing page + dashboard
│   └── cli/          # `npx skillbridge` CLI installer
├── packages/
│   ├── core/         # NormalizedSkill Zod schema + adapter contracts
│   ├── adapters/     # Source adapters (parse from GitHub) + target adapters (serialize to platform)
│   └── registry/     # Crawler + skill index
└── docs/
```

### The core IP: normalized schema

Every skill — regardless of source — is normalized into a single Zod-validated schema with four primitives: `name`, `description`, `body`, `assets`. Every source adapter parses into this shape. Every target adapter serializes from it. Adding a new source = one parser file. Adding a new target = one serializer file. The rest is shared infrastructure.

See [`packages/core/src/schema/skill.ts`](packages/core/src/schema/skill.ts) for the canonical schema.

### Adapter pattern

- **Source adapters** parse skills FROM external sources (GitHub repos). Examples: `superpowersSource` (parses `obra/superpowers`), `eccSource`, `cavemanSource`.
- **Target adapters** serialize skills TO platform-native formats. Examples: `claudeTarget` (writes `.claude/skills/<name>/SKILL.md`), `cursorTarget` (writes `.cursor/rules/<name>.mdc`), `lovableTarget` (produces a copy-paste system prompt).

See [`packages/adapters/src/`](packages/adapters/src/) for reference implementations.

## Quick start

### Use the CLI

```bash
# Install a skill (auto-detects your AI builder)
npx skillbridge install brainstorming

# Force a specific target
npx skillbridge install tdd --target lovable

# Search the registry
npx skillbridge search debugging

# See what's installed
npx skillbridge list

# Detect which AI builder is in the current dir
npx skillbridge detect
```

### Run the web app locally

```bash
git clone https://github.com/<your-org>/skillbridge.git
cd skillbridge
bun install
bun dev
```

Open http://localhost:3000.

### Run the tests

```bash
bun test
```

## Development

### Tech stack

- **Monorepo**: Bun workspaces, TypeScript strict mode
- **Web**: Next.js 15, React 19, Tailwind 4, Framer Motion, Lenis
- **CLI**: Bun, raw ANSI colors (zero deps)
- **Core**: Zod, gray-matter, unified/remark
- **Registry** (planned): Postgres on Neon, Cloudflare Workers for crawling

### Commands

```bash
bun install          # install all workspace deps
bun dev              # start web dev server (localhost:3000)
bun test             # run all tests
bun run build        # build all packages
bun run typecheck    # tsc --noEmit across all packages
bun run cli          # run the CLI in dev mode
```

## Roadmap

- [x] **Phase 0** — Monorepo scaffold, normalized schema, reference adapters, CLI skeleton
- [ ] **Phase 1** — Crawler MVP (GitHub search → ingest → index), CLI registry fetch wired
- [ ] **Phase 2** — Web dashboard (browse, search, one-click install)
- [ ] **Phase 3** — MCP server (live skills in Claude Desktop, Cursor, etc.)
- [ ] **Phase 4** — Browser extension (in-page skill injection for Lovable/Base44/v0)
- [ ] **Phase 5** — Live-update tracking (webhooks for starred repos)

## License

MIT © SkillBridge
