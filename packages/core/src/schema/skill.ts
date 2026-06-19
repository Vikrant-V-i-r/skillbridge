/**
 * NormalizedSkill — the canonical intermediate representation for every skill
 * in the SkillBridge registry. Every source adapter parses INTO this shape.
 * Every target adapter serializes FROM this shape.
 *
 * If you change this schema, every adapter must be updated and re-tested.
 * Bump the SCHEMA_VERSION and run `bun test` in packages/adapters.
 *
 * Design principles:
 * - Strict superset of what any platform can represent
 * - Provenance-tracked (source field) for integrity verification
 * - Lossy edges (web-only platforms) are explicit, not implicit
 */

import { z } from "zod";

export const SCHEMA_VERSION = "0.1.0" as const;

/* ------------------------------------------------------------------ */
/*  Asset definitions                                                  */
/* ------------------------------------------------------------------ */

export const AssetSchema = z.object({
  /** Relative path within the skill directory, e.g. "scripts/setup.sh" */
  path: z.string().min(1),
  /** MIME type or file extension hint, e.g. "text/x-shellscript" */
  type: z.string().min(1),
  /** File size in bytes (for budgeting on platforms with size limits) */
  size: z.number().int().nonnegative().optional(),
  /** SHA-256 content hash for integrity verification */
  hash: z.string().regex(/^[a-f0-9]{64}$/).optional(),
  /** Raw content if inlined (for small assets) */
  content: z.string().optional(),
});

export type Asset = z.infer<typeof AssetSchema>;

export const HookSchema = z.object({
  /** Lifecycle event: pre-install, post-install, pre-invoke, post-invoke */
  event: z.enum(["pre-install", "post-install", "pre-invoke", "post-invoke"]),
  /** Script path or inline command */
  command: z.string().min(1),
  /** OS filter, undefined = all platforms */
  os: z.enum(["darwin", "linux", "win32"]).optional(),
});

export type Hook = z.infer<typeof HookSchema>;

/* ------------------------------------------------------------------ */
/*  Source provenance                                                  */
/* ------------------------------------------------------------------ */

export const SourceSchema = z.object({
  /** Source type — drives which adapter parsed this skill */
  type: z.enum(["github", "gitlab", "local", "registry"]),
  /** Full repo identifier, e.g. "obra/superpowers" */
  repo: z.string().min(1),
  /** Git ref: branch name, tag, or commit SHA */
  ref: z.string().min(1),
  /** Commit SHA at time of ingest (for reproducibility) */
  commit: z.string().regex(/^[a-f0-9]{7,40}$/).optional(),
  /** Path to the skill within the repo, e.g. "skills/brainstorming/" */
  path: z.string().min(1),
  /** Original format detected: claude-skill-md, cursor-rules, codex-plugin, etc. */
  format: z.string().min(1),
  /** SHA-256 of the normalized skill body (Caveman's computedHash pattern) */
  hash: z.string().regex(/^[a-f0-9]{64}$/),
  /** When this skill was ingested */
  ingestedAt: z.string().datetime(),
});

export type Source = z.infer<typeof SourceSchema>;

/* ------------------------------------------------------------------ */
/*  Triggers — when should this skill activate?                       */
/* ------------------------------------------------------------------ */

export const TriggerSchema = z.object({
  /** Glob patterns the trigger matches against (file paths, etc.) */
  globs: z.array(z.string()).default([]),
  /** Natural-language keywords the model should match on */
  keywords: z.array(z.string()).default([]),
  /** If true, always inject into context (Cursor's alwaysApply) */
  alwaysApply: z.boolean().default(false),
});

export type Trigger = z.infer<typeof TriggerSchema>;

/* ------------------------------------------------------------------ */
/*  Platform coverage — which targets can this skill export to?       */
/* ------------------------------------------------------------------ */

export const COVERAGE_LEVEL = z.enum([
  "full",      // Lossless export, all fields preserved
  "partial",   // Lossy — assets dropped, but body+description preserved
  "trimmed",   // Lossy — body truncated to fit platform size limit
  "none",      // Cannot export to this platform
]);
export type CoverageLevel = z.infer<typeof COVERAGE_LEVEL>;

/* ------------------------------------------------------------------ */
/*  The normalized skill                                               */
/* ------------------------------------------------------------------ */

export const NormalizedSkillSchema = z.object({
  /** Schema version, for migration purposes */
  schemaVersion: z.literal(SCHEMA_VERSION),

  /** Unique kebab-case identifier within the source repo */
  name: z
    .string()
    .min(1)
    .max(64)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "name must be kebab-case (lowercase, hyphens, no spaces)"
    ),

  /** Display name — human-readable, may contain spaces and caps */
  displayName: z.string().min(1).max(128).optional(),

  /** 1-3 sentence summary the model uses to decide whether to invoke */
  description: z.string().min(10).max(2048),

  /** Markdown body — the actual instructions the model reads when activated */
  body: z.string().min(1),

  /** Optional long-form description for the registry listing page */
  longDescription: z.string().optional(),

  /** Semantic tags for the registry: "testing", "debugging", "planning", etc. */
  tags: z.array(z.string().min(1).max(32)).default([]),

  /** Optional assets: scripts, sub-agents, references, hooks */
  assets: z
    .object({
      scripts: z.array(AssetSchema).default([]),
      agents: z.array(AssetSchema).default([]),
      references: z.array(AssetSchema).default([]),
      hooks: z.array(HookSchema).default([]),
    })
    .default({}),

  /** When should this skill be invoked? */
  triggers: TriggerSchema.optional(),

  /** Author info (extracted from repo or skill frontmatter) */
  author: z
    .object({
      name: z.string().min(1),
      email: z.string().email().optional(),
      url: z.string().url().optional(),
    })
    .optional(),

  /** License SPDX identifier (e.g. "MIT", "Apache-2.0") */
  license: z.string().optional(),

  /** Version of the skill itself (semver) */
  version: z
    .string()
    .regex(/^\d+\.\d+\.\d+(?:-[\w.]+)?$/)
    .optional(),

  /** Provenance — where this skill came from */
  source: SourceSchema,

  /** Coverage map — which targets can serialize this skill, and how lossy */
  coverage: z
    .record(z.string(), COVERAGE_LEVEL)
    .default({}),

  /** Star count at time of ingest (registry ranking signal) */
  stars: z.number().int().nonnegative().optional(),

  /** Last-updated timestamp on the source repo */
  updatedAt: z.string().datetime().optional(),
});

export type NormalizedSkill = z.infer<typeof NormalizedSkillSchema>;

/* ------------------------------------------------------------------ */
/*  Validation helpers                                                 */
/* ------------------------------------------------------------------ */

/** Parse unknown input into a NormalizedSkill, throwing on invalid */
export function parseSkill(input: unknown): NormalizedSkill {
  return NormalizedSkillSchema.parse(input);
}

/** Safe parse — returns a result type, never throws */
export function safeParseSkill(
  input: unknown
): { success: true; data: NormalizedSkill } | { success: false; error: z.ZodError } {
  const result = NormalizedSkillSchema.safeParse(input);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, error: result.error };
}

/** Compute a coverage level for a given target platform */
export function computeCoverage(
  skill: NormalizedSkill,
  target: string
): CoverageLevel {
  // Web-only platforms cannot accept assets
  const webOnlyTargets = ["lovable", "base44", "v0", "emergent", "bolt"];
  if (webOnlyTargets.includes(target)) {
    const hasAssets =
      skill.assets.scripts.length > 0 ||
      skill.assets.agents.length > 0 ||
      skill.assets.hooks.length > 0;
    if (hasAssets) return "partial";
    return "full";
  }

  // File-based targets can accept everything
  return "full";
}
