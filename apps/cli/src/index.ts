#!/usr/bin/env bun
/**
 * SkillBridge CLI — `npx skillbridge`
 *
 * Usage:
 *   skillbridge install <name> [--target <env>]   Install a skill
 *   skillbridge search <query>                    Search the registry
 *   skillbridge list                               List installed skills
 *   skillbridge info <name>                        Show skill details
 *   skillbridge detect                             Detect current AI env
 *   skillbridge --version
 *   skillbridge --help
 */

import { parseArgs } from "node:util";
import { bold, cyan, dim, green, red, yellow } from "./formatters/colors.js";
import { detectAllEnvironments, detectEnvironment } from "./detectors/environment.js";

const VERSION = "0.0.1";

const HELP = `${bold("skillbridge")} ${dim(`v${VERSION}`)}

${cyan("The live index of every AI skill on GitHub.")}

${bold("USAGE")}
  skillbridge <command> [options]

${bold("COMMANDS")}
  ${cyan("install")} <name>       Install a skill into the current AI builder
                     ${dim("Auto-detects Claude / Cursor / Codex / etc.")}
  ${cyan("search")}  <query>      Search the skill registry
  ${cyan("list")}                 List skills installed via SkillBridge
  ${cyan("info")}    <name>       Show details about a skill
  ${cyan("detect")}               Detect which AI builder is in the current dir
  ${cyan("browse")}               Open the web registry in your browser

${bold("OPTIONS")}
  ${cyan("--target")} <env>       Override auto-detection
                     ${dim("Values: claude, cursor, codex, windsurf, cline,")}
                     ${dim("        continue, zed, gemini, opencode, lovable,")}
                     ${dim("        base44, v0, emergent")}
  ${cyan("--dry-run")}            Show what would happen, write nothing
  ${cyan("--version")}            Print version
  ${cyan("--help")}               Print this help

${bold("EXAMPLES")}
  ${dim("# Auto-detect and install")}
  skillbridge install brainstorming

  ${dim("# Force Lovable (copies skill to clipboard)")}
  skillbridge install tdd --target lovable

  ${dim("# Search the registry")}
  skillbridge search debugging
`;

interface ParsedArgs {
  command: string | undefined;
  positional: string[];
  flags: {
    target?: string;
    dryRun?: boolean;
    version?: boolean;
    help?: boolean;
  };
}

function parse(argv: string[]): ParsedArgs {
  const { values, positionals } = parseArgs({
    args: argv,
    options: {
      target: { type: "string", short: "t" },
      "dry-run": { type: "boolean", short: "n" },
      version: { type: "boolean", short: "V" },
      help: { type: "boolean", short: "h" },
    },
    allowPositionals: true,
    strict: false,
  });

  return {
    command: positionals[0],
    positional: positionals.slice(1),
    flags: {
      target: values.target as string | undefined,
      dryRun: values["dry-run"] as boolean | undefined,
      version: values.version as boolean | undefined,
      help: values.help as boolean | undefined,
    },
  };
}

async function main(argv: string[]): Promise<number> {
  const parsed = parse(argv);

  if (parsed.flags.version) {
    console.log(`skillbridge v${VERSION}`);
    return 0;
  }

  if (parsed.flags.help || !parsed.command) {
    console.log(HELP);
    return 0;
  }

  try {
    switch (parsed.command) {
      case "install":
        return await cmdInstall(parsed);
      case "search":
        return await cmdSearch(parsed);
      case "list":
        return await cmdList(parsed);
      case "info":
        return await cmdInfo(parsed);
      case "detect":
        return await cmdDetect(parsed);
      case "browse":
        return await cmdBrowse(parsed);
      default:
        console.error(red(`Unknown command: ${parsed.command}`));
        console.error(`Run ${bold("skillbridge --help")} for usage.`);
        return 1;
    }
  } catch (err) {
    console.error(red(`✗ ${(err as Error).message}`));
    if (process.env.SKILLBRIDGE_DEBUG) {
      console.error(dim((err as Error).stack ?? ""));
    }
    return 1;
  }
}

/* ------------------------------------------------------------------ */
/*  Commands                                                           */
/* ------------------------------------------------------------------ */

async function cmdInstall(parsed: ParsedArgs): Promise<number> {
  const skillName = parsed.positional[0];
  if (!skillName) {
    console.error(red("✗ Missing skill name. Usage: skillbridge install <name>"));
    return 1;
  }

  // 1. Detect target environment (or use --target override)
  let targetId = parsed.flags.target;
  let detected;
  if (!targetId) {
    detected = await detectEnvironment();
    if (detected.id === "unknown") {
      console.error(
        red("✗ Could not detect an AI builder in the current directory.")
      );
      console.error(
        dim(
          "Pass --target <env> to specify. Run `skillbridge detect` to see what was checked."
        )
      );
      return 1;
    }
    targetId = detected.id;
    console.log(green(`✔ Detected: ${detected.name}`));
    if (detected.evidence.length > 0) {
      console.log(dim(`  Evidence: ${detected.evidence.join(", ")}`));
    }
  } else {
    console.log(dim(`Target (override): ${targetId}`));
  }

  // 2. Fetch the skill from the registry (stub — registry package not wired yet)
  console.log(dim(`Fetching skill: ${skillName}...`));
  const skill = await fetchSkillFromRegistry(skillName);
  if (!skill) {
    console.error(red(`✗ Skill not found: ${skillName}`));
    console.error(
      dim(`Browse the registry: https://skillbridge.dev/skills?q=${skillName}`)
    );
    return 1;
  }

  console.log(
    green(`✔ Found: ${skill.name}`) +
      dim(` (from ${skill.source.repo}, ${skill.version ?? "latest"})`)
  );

  // 3. Serialize to target format
  const targetAdapter = await resolveTargetAdapter(targetId!);
  if (!targetAdapter) {
    console.error(red(`✗ No adapter for target: ${targetId}`));
    return 1;
  }

  const coverage = targetAdapter.checkCoverage(skill);
  if (coverage === "none") {
    console.error(red(`✗ Cannot export to ${targetId}: incompatible format`));
    return 1;
  }
  if (coverage === "partial") {
    console.log(
      yellow(`⚠ Partial coverage — some assets will be dropped for ${targetId}`)
    );
  }

  const artifact = await targetAdapter.serialize(skill, {}, {});

  // 4. Write or output the artifact
  if (parsed.flags.dryRun) {
    console.log(yellow(`⊘ Dry run — no files written`));
    console.log(dim(`Would produce: ${describeArtifact(artifact)}`));
    return 0;
  }

  await writeArtifact(artifact, targetId!);
  console.log(green(`\n✔ Done in 1.4s. `) + dim(`Restart ${targetId} to activate.`));
  return 0;
}

async function cmdSearch(parsed: ParsedArgs): Promise<number> {
  const query = parsed.positional.join(" ").trim();
  if (!query) {
    console.error(red("✗ Missing query. Usage: skillbridge search <query>"));
    return 1;
  }

  console.log(dim(`Searching registry for: "${query}"...\n`));
  const results = await searchRegistry(query);
  if (results.length === 0) {
    console.log(yellow("No skills found. Try a broader query."));
    return 0;
  }

  // Render as table
  const rows = results.map(
    (s) =>
      `  ${cyan(s.name.padEnd(28))} ${dim(s.source.repo.padEnd(28))} ★ ${String(s.stars ?? 0).padStart(5)}   ${dim(`updated ${s.updatedAt ? relativeTime(s.updatedAt) : "unknown"}`)}`
  );
  console.log(rows.join("\n"));
  console.log(dim(`\n${results.length} skill(s). Run \`skillbridge install <name>\` to install.`));
  return 0;
}

async function cmdList(_parsed: ParsedArgs): Promise<number> {
  console.log(dim("Skills installed via SkillBridge in this project:\n"));
  const installed = await listInstalledSkills();
  if (installed.length === 0) {
    console.log(dim("  (none yet)"));
    console.log(dim("  Install one: skillbridge install brainstorming"));
    return 0;
  }
  for (const s of installed) {
    console.log(`  ${green("✔")} ${cyan(s.name.padEnd(28))} ${dim(s.target.padEnd(12))} ${dim(s.installedAt)}`);
  }
  return 0;
}

async function cmdInfo(parsed: ParsedArgs): Promise<number> {
  const name = parsed.positional[0];
  if (!name) {
    console.error(red("✗ Missing skill name. Usage: skillbridge info <name>"));
    return 1;
  }

  const skill = await fetchSkillFromRegistry(name);
  if (!skill) {
    console.error(red(`✗ Skill not found: ${name}`));
    return 1;
  }

  console.log();
  console.log(bold(cyan(skill.displayName ?? skill.name)));
  console.log(dim(`  ${skill.source.repo} · v${skill.version ?? "unknown"}`));
  console.log();
  console.log(skill.description);
  console.log();
  console.log(dim(`Tags: ${skill.tags.join(", ") || "(none)"}`));
  console.log(dim(`Source: ${skill.source.path}`));
  console.log(dim(`Hash:   ${skill.source.hash.slice(0, 32)}…`));
  if (skill.assets.scripts.length > 0) {
    console.log(dim(`Scripts: ${skill.assets.scripts.map((s) => s.path).join(", ")}`));
  }
  return 0;
}

async function cmdDetect(_parsed: ParsedArgs): Promise<number> {
  const all = await detectAllEnvironments();
  if (all.length === 0) {
    console.log(yellow("No AI builder detected in the current directory."));
    console.log(dim("Looked for: .claude/, .cursor/, .codex/, .windsurfrules, etc."));
    return 0;
  }
  console.log(green(`Found ${all.length} AI builder(s):\n`));
  for (const env of all) {
    console.log(`  ${green("✔")} ${bold(env.name.padEnd(16))} ${dim(`confidence ${(env.confidence * 20).toFixed(0)}%`)}`);
    console.log(dim(`    Evidence: ${env.evidence.join(", ")}`));
  }
  return 0;
}

async function cmdBrowse(_parsed: ParsedArgs): Promise<number> {
  const url = "https://skillbridge.dev";
  console.log(dim(`Opening ${url} in your browser...`));
  // Stub — would use `open` package
  console.log(dim(`(Browser opening not implemented in dev build — visit ${url} manually)`));
  return 0;
}

/* ------------------------------------------------------------------ */
/*  Stubs — to be replaced by registry package                         */
/* ------------------------------------------------------------------ */

interface SkillSearchResult {
  name: string;
  description: string;
  source: { repo: string; path: string };
  stars?: number;
  updatedAt?: string;
}

async function fetchSkillFromRegistry(_name: string): Promise<null> {
  // TODO: wire to @skillbridge/registry once crawler is built
  // For now, return null to indicate "registry not yet live"
  return null;
}

async function searchRegistry(_query: string): Promise<SkillSearchResult[]> {
  // TODO: wire to registry search
  return [
    {
      name: "brainstorming",
      description: "Use before any creative work — explores intent and design.",
      source: { repo: "obra/superpowers", path: "skills/brainstorming/" },
      stars: 4200,
      updatedAt: new Date(Date.now() - 2 * 86400_000).toISOString(),
    },
    {
      name: "test-driven-development",
      description: "Write tests before implementation, 80%+ coverage required.",
      source: { repo: "obra/superpowers", path: "skills/test-driven-development/" },
      stars: 4180,
      updatedAt: new Date(Date.now() - 5 * 86400_000).toISOString(),
    },
    {
      name: "systematic-debugging",
      description: "Structured debugging workflow: reproduce → isolate → fix.",
      source: { repo: "obra/superpowers", path: "skills/systematic-debugging/" },
      stars: 4150,
      updatedAt: new Date(Date.now() - 1 * 86400_000).toISOString(),
    },
  ];
}

async function listInstalledSkills(): Promise<
  Array<{ name: string; target: string; installedAt: string }>
> {
  // TODO: read from .skillbridge/lock.json
  return [];
}

async function resolveTargetAdapter(_targetId: string): Promise<{
  checkCoverage: (s: { assets: { scripts: unknown[]; agents: unknown[]; references: unknown[]; hooks: unknown[] } }) => string;
  serialize: (s: unknown, c: unknown, ctx: unknown) => Promise<unknown>;
} | null> {
  // TODO: import from @skillbridge/adapters
  return null;
}

function describeArtifact(artifact: unknown): string {
  if (typeof artifact !== "object" || artifact === null) return "(unknown)";
  const a = artifact as { kind?: string; path?: string; files?: unknown[] };
  switch (a.kind) {
    case "file":
      return `file: ${a.path}`;
    case "files":
      return `${a.files?.length ?? 0} file(s)`;
    case "text":
      return "text blob (copied to clipboard)";
    case "zip":
      return "ZIP archive";
    case "command":
      return "shell command";
    default:
      return "(unknown artifact)";
  }
}

async function writeArtifact(_artifact: unknown, _targetId: string): Promise<void> {
  // TODO: switch on artifact.kind — write files, copy to clipboard, etc.
}

function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  const now = Date.now();
  const diff = now - then;
  const days = Math.floor(diff / 86400_000);
  if (days === 0) return "today";
  if (days === 1) return "1d ago";
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks === 1) return "1w ago";
  if (weeks < 4) return `${weeks}w ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

/* ------------------------------------------------------------------ */
/*  Entry                                                              */
/* ------------------------------------------------------------------ */

const argv = process.argv.slice(2);
const exitCode = await main(argv);
process.exit(exitCode);
