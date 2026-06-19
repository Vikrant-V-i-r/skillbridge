/**
 * Environment detection — which AI builder is the user running in?
 *
 * The CLI auto-detects the environment by looking for telltale files
 * and directories in the project root.
 */

export type DetectedEnvironment =
  | { id: "claude"; name: "Claude Code"; confidence: number; evidence: string[] }
  | { id: "cursor"; name: "Cursor"; confidence: number; evidence: string[] }
  | { id: "codex"; name: "Codex"; confidence: number; evidence: string[] }
  | { id: "windsurf"; name: "Windsurf"; confidence: number; evidence: string[] }
  | { id: "cline"; name: "Cline"; confidence: number; evidence: string[] }
  | { id: "continue"; name: "Continue"; confidence: number; evidence: string[] }
  | { id: "zed"; name: "Zed"; confidence: number; evidence: string[] }
  | { id: "gemini"; name: "Gemini CLI"; confidence: number; evidence: string[] }
  | { id: "opencode"; name: "OpenCode"; confidence: number; evidence: string[] }
  | { id: "unknown"; name: "Unknown"; confidence: 0; evidence: string[] };

export interface DetectionRule {
  env: DetectedEnvironment["id"];
  /** Files or dirs whose presence implies this env */
  files: string[];
  /** Globs to test (e.g. "*.mdc" → Cursor rules) */
  globs?: string[];
  /** Config file JSON keys to inspect */
  configKeys?: Array<{ file: string; keyPath: string }>;
}

export const DETECTION_RULES: DetectionRule[] = [
  {
    env: "claude",
    files: [".claude/", ".claude-plugin/", "CLAUDE.md", "AGENTS.md"],
  },
  {
    env: "cursor",
    files: [".cursor/", ".cursor-plugin/"],
    globs: [".cursor/rules/*.mdc"],
  },
  {
    env: "codex",
    files: [".codex/", ".codex-plugin/", ".codex-plugin/plugin.json"],
  },
  {
    env: "windsurf",
    files: [".windsurfrules", ".codeium/", ".windsurf/"],
  },
  {
    env: "cline",
    files: [".clinerules", ".cline/"],
  },
  {
    env: "continue",
    files: [".continue/", "continue.json", ".continuerc.json"],
  },
  {
    env: "zed",
    files: [".zed/", "zed.json"],
  },
  {
    env: "gemini",
    files: ["GEMINI.md", ".gemini/", ".gemini-extension.json"],
  },
  {
    env: "opencode",
    files: [".opencode/", "opencode.json"],
  },
];
