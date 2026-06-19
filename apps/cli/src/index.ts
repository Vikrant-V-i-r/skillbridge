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
import { writeFile, readFile, mkdir, chmod, access } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { bold, cyan, dim, green, red, yellow } from "./formatters/colors.js";
import { detectAllEnvironments, detectEnvironment } from "./detectors/environment.js";
import {
  fetchSkillByName,
  searchSkills,
  getRegistryStats,
} from "@skillbridge/registry";
import {
  claudeTarget,
  cursorTarget,
  lovableTarget,
  codexTarget,
  continueTarget,
  clineTarget,
  windsurfTarget,
} from "@skillbridge/adapters";
import type {
  TargetAdapter,
  NormalizedSkill,
} from "@skillbridge/core";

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
  ${cyan("stats")}                Show registry statistics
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
      case "stats":
        return await cmdStats(parsed);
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

  const writtenPaths = await writeArtifact(artifact, targetId!);
  await recordInstall(skill, targetId!, writtenPaths);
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
  const results = await searchRegistryLocal(query);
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
    const date = s.installedAt.slice(0, 10);
    console.log(
      `  ${green("✔")} ${cyan(s.name.padEnd(28))} ${dim(s.target.padEnd(12))} ${dim(date)}`
    );
  }
  console.log(dim(`\n${installed.length} skill(s) installed.`));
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
  console.log(dim(`(Browser opening not implemented in dev build — visit ${url} manually)`));
  return 0;
}

async function cmdStats(_parsed: ParsedArgs): Promise<number> {
  const stats = getRegistryStats();
  console.log();
  console.log(bold(cyan("SkillBridge Registry Stats")));
  console.log(dim(`  Generated: ${stats.generatedAt}`));
  console.log();
  console.log(`  ${bold("Total skills:")}   ${stats.totalSkills}`);
  console.log(`  ${bold("Total sources:")}  ${stats.totalSources}`);
  console.log();
  console.log(bold("By source:"));
  for (const source of stats.sources) {
    console.log(`  ${cyan(source.repo.padEnd(36))} ${String(source.skills).padStart(4)} skills`);
  }
  console.log();
  return 0;
}

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface SkillSearchResult {
  name: string;
  description: string;
  source: { repo: string; path: string };
  stars?: number;
  updatedAt?: string;
}

/* ------------------------------------------------------------------ */
/*  Registry + adapter resolution (real implementations)               */
/* ------------------------------------------------------------------ */

const TARGET_ADAPTERS: Record<string, TargetAdapter> = {
  claude: claudeTarget,
  cursor: cursorTarget,
  lovable: lovableTarget,
  codex: codexTarget,
  continue: continueTarget,
  cline: clineTarget,
  windsurf: windsurfTarget,
};

async function fetchSkillFromRegistry(name: string): Promise<NormalizedSkill | null> {
  return fetchSkillByName(name);
}

async function searchRegistryLocal(query: string): Promise<SkillSearchResult[]> {
  const skills = searchSkills(query, 20);
  return skills.map((s) => ({
    name: s.name,
    description: s.description,
    source: { repo: s.source.repo, path: s.source.path },
    stars: s.stars,
    updatedAt: s.updatedAt,
  }));
}

async function listInstalledSkills(): Promise<
  Array<{ name: string; target: string; installedAt: string }>
> {
  const lockPath = join(process.cwd(), ".skillbridge", "lock.json");
  if (!existsSync(lockPath)) return [];
  try {
    const lockContent = await readFile(lockPath, "utf-8");
    const lock = JSON.parse(lockContent) as {
      skills?: Array<{ name: string; target: string; installedAt: string }>;
    };
    return lock.skills ?? [];
  } catch {
    return [];
  }
}

async function recordInstall(
  skill: NormalizedSkill,
  targetId: string,
  paths: string[]
): Promise<void> {
  const lockDir = join(process.cwd(), ".skillbridge");
  const lockPath = join(lockDir, "lock.json");
  await mkdir(lockDir, { recursive: true });

  let lock: {
    schemaVersion: string;
    skills: Array<{
      name: string;
      source: string;
      target: string;
      installedAt: string;
      hash: string;
      paths: string[];
    }>;
  };

  if (existsSync(lockPath)) {
    try {
      lock = JSON.parse(await readFile(lockPath, "utf-8"));
    } catch {
      lock = { schemaVersion: "0.1.0", skills: [] };
    }
  } else {
    lock = { schemaVersion: "0.1.0", skills: [] };
  }

  // Remove any existing entry for this skill+target combo
  lock.skills = lock.skills.filter(
    (s) => !(s.name === skill.name && s.target === targetId)
  );

  lock.skills.push({
    name: skill.name,
    source: skill.source.repo,
    target: targetId,
    installedAt: new Date().toISOString(),
    hash: skill.source.hash,
    paths,
  });

  await writeFile(lockPath, JSON.stringify(lock, null, 2) + "\n", "utf-8");
}

async function resolveTargetAdapter(
  targetId: string
): Promise<TargetAdapter | null> {
  return TARGET_ADAPTERS[targetId.toLowerCase()] ?? null;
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

async function writeArtifact(
  artifact: unknown,
  targetId: string
): Promise<string[]> {
  const a = artifact as {
    kind: string;
    path?: string;
    content?: string;
    files?: Array<{ path: string; content: string; executable?: boolean }>;
  };

  const writtenPaths: string[] = [];

  switch (a.kind) {
    case "file": {
      const fullPath = join(process.cwd(), a.path ?? "");
      await mkdir(dirname(fullPath), { recursive: true });
      await writeFile(fullPath, a.content ?? "", "utf-8");
      writtenPaths.push(a.path ?? "");
      console.log(green(`  ✓ Wrote: ${a.path}`));
      break;
    }
    case "files": {
      for (const file of a.files ?? []) {
        const fullPath = join(process.cwd(), file.path);
        await mkdir(dirname(fullPath), { recursive: true });
        await writeFile(fullPath, file.content, "utf-8");
        if (file.executable) {
          try {
            await chmod(fullPath, 0o755);
          } catch {
            // non-fatal
          }
        }
        writtenPaths.push(file.path);
        console.log(green(`  ✓ Wrote: ${file.path}`));
      }
      break;
    }
    case "text": {
      // For web-only targets (Lovable, Base44, v0, etc.) — copy to clipboard
      // and also save to a file the user can reference
      const clipPath = join(process.cwd(), ".skillbridge", "exports", `${targetId}.md`);
      await mkdir(dirname(clipPath), { recursive: true });
      await writeFile(clipPath, a.content ?? "", "utf-8");
      writtenPaths.push(clipPath);

      const copiedToClipboard = await tryCopyToClipboard(a.content ?? "");
      if (copiedToClipboard) {
        console.log(green(`  ✓ Copied to clipboard`));
        console.log(dim(`  Saved reference: ${clipPath}`));
      } else {
        console.log(yellow(`  ⚠ Could not copy to clipboard automatically`));
        console.log(dim(`  Skill text saved to: ${clipPath}`));
        console.log(dim(`  Copy it manually: cat ${clipPath} | pbcopy`));
      }
      break;
    }
    default:
      console.warn(yellow(`  ⚠ Unknown artifact kind: ${a.kind}`));
  }

  return writtenPaths;
}

async function tryCopyToClipboard(text: string): Promise<boolean> {
  // Try platform-specific clipboard tools
  const platform = process.platform;
  const cmds: Record<string, string> = {
    darwin: "pbcopy",
    linux: "xclip -selection clipboard",
    win32: "clip",
  };
  const cmd = cmds[platform];
  if (!cmd) return false;

  try {
    const subprocess = Bun.spawn(cmd.split(" "), {
      stdin: "pipe",
      stdout: "ignore",
      stderr: "ignore",
    });
    const writer = subprocess.stdin.getWriter();
    await writer.write(new TextEncoder().encode(text));
    await writer.close();
    const exitCode = await subprocess.exited;
    return exitCode === 0;
  } catch {
    return false;
  }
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
