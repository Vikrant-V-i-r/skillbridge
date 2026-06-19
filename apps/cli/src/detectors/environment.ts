/**
 * Environment detector — scans the current directory for telltale files
 * and returns the most-likely AI builder the user is running.
 *
 * Priority order: most-specific signature first. If multiple are present,
 * the user has multiple builders installed — we return the highest-confidence
 * one and let `--target` override.
 */

import { readdir, stat } from "node:fs/promises";
import { join, resolve } from "node:path";
import { DETECTION_RULES } from "@skillbridge/core";
import type { DetectedEnvironment } from "@skillbridge/core";

export interface DetectOptions {
  /** Directory to scan, default cwd */
  cwd?: string;
  /** If true, return all matches sorted by confidence; default returns top */
  returnAll?: boolean;
}

export async function detectEnvironment(
  options: DetectOptions = {}
): Promise<DetectedEnvironment> {
  const cwd = options.cwd ?? process.cwd();
  const matches = await scanForEnvironments(cwd);
  matches.sort((a, b) => b.confidence - a.confidence);

  if (matches.length === 0) {
    return { id: "unknown", name: "Unknown", confidence: 0, evidence: [] };
  }

  return matches[0]!;
}

export async function detectAllEnvironments(
  options: DetectOptions = {}
): Promise<DetectedEnvironment[]> {
  const cwd = options.cwd ?? process.cwd();
  const matches = await scanForEnvironments(cwd);
  matches.sort((a, b) => b.confidence - a.confidence);
  return matches;
}

async function scanForEnvironments(cwd: string): Promise<DetectedEnvironment[]> {
  const entries = await listDirEntries(cwd);
  const matches: DetectedEnvironment[] = [];

  for (const rule of DETECTION_RULES) {
    const evidence: string[] = [];
    let confidence = 0;

    for (const file of rule.files) {
      const found = await findEntry(entries, file);
      if (found) {
        evidence.push(found);
        confidence += file.endsWith("/") ? 2 : 1.5;
      }
    }

    if (rule.globs) {
      for (const glob of rule.globs) {
        const matched = matchGlobInEntries(entries, glob);
        if (matched.length > 0) {
          evidence.push(...matched);
          confidence += matched.length * 0.5;
        }
      }
    }

    if (evidence.length > 0) {
      matches.push({
        id: rule.env,
        name: envName(rule.env),
        confidence: Math.min(confidence, 5),
        evidence,
      });
    }
  }

  return matches;
}

async function listDirEntries(dir: string): Promise<string[]> {
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    return entries.map((e) => (e.isDirectory() ? `${e.name}/` : e.name));
  } catch {
    return [];
  }
}

async function findEntry(
  entries: string[],
  pattern: string
): Promise<string | null> {
  if (pattern.endsWith("/")) {
    // directory
    const dirName = pattern.slice(0, -1);
    const match = entries.find((e) => e === `${dirName}/`);
    return match ?? null;
  }
  const match = entries.find((e) => e === pattern);
  return match ?? null;
}

function matchGlobInEntries(entries: string[], glob: string): string[] {
  // Simple glob: support "dir/*.ext" and "*.ext"
  if (glob.includes("/")) {
    const [dir, fileGlob] = glob.split("/");
    const dirEntry = entries.find((e) => e === `${dir}/`);
    if (!dirEntry) return [];
    // For simplicity we just signal that the dir exists; full glob would require
    // listing inside the dir. The CLI can do this lazily.
    return [glob];
  }
  // No slash — match in current dir
  const ext = glob.replace("*", "");
  return entries.filter((e) => e.endsWith(ext));
}

function envName(env: DetectedEnvironment["id"]): string {
  const names: Record<DetectedEnvironment["id"], string> = {
    claude: "Claude Code",
    cursor: "Cursor",
    codex: "Codex",
    windsurf: "Windsurf",
    cline: "Cline",
    continue: "Continue",
    zed: "Zed",
    gemini: "Gemini CLI",
    opencode: "OpenCode",
    unknown: "Unknown",
  };
  return names[env] ?? "Unknown";
}
