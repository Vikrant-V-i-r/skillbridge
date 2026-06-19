/**
 * Adapter contracts.
 *
 * A SourceAdapter ingests skills FROM an external source (GitHub repo,
 * local directory, etc.) and produces NormalizedSkill[].
 *
 * A TargetAdapter serializes a NormalizedSkill INTO a target platform's
 * native format (Claude SKILL.md, Cursor .mdc, Lovable prompt blob, etc.).
 *
 * Adapters are pure functions where possible. Side effects (filesystem,
 * network) are isolated to the ingest/export entry points.
 */

import type { NormalizedSkill, CoverageLevel } from "../schema/index.js";

/* ------------------------------------------------------------------ */
/*  Source adapters                                                    */
/* ------------------------------------------------------------------ */

export interface SourceAdapterContext {
  /** GitHub token if available (for higher rate limits) */
  githubToken?: string;
  /** Cache instance (KV, Map, whatever) for deduplication */
  cache?: SourceCache;
  /** Logger */
  log?: (level: "info" | "warn" | "error", message: string, meta?: unknown) => void;
}

export interface SourceCache {
  get<T>(key: string): Promise<T | undefined>;
  set<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;
}

export interface SourceAdapter<TConfig = Record<string, never>> {
  /** Unique adapter identifier, e.g. "superpowers", "ecc", "caveman" */
  readonly id: string;

  /** Human-readable name */
  readonly name: string;

  /** Source format this adapter parses, e.g. "claude-skill-md" */
  readonly format: string;

  /** Detect whether this adapter can handle the given source */
  detect(source: string, config?: TConfig): Promise<boolean>;

  /** Ingest all skills from the source */
  ingest(source: string, config: TConfig, ctx: SourceAdapterContext): Promise<NormalizedSkill[]>;
}

/* ------------------------------------------------------------------ */
/*  Target adapters                                                    */
/* ------------------------------------------------------------------ */

export interface TargetAdapterContext {
  /** Output directory for file-based targets */
  outputDir?: string;
  /** Whether to overwrite existing files */
  overwrite?: boolean;
  /** Logger */
  log?: (level: "info" | "warn" | "error", message: string, meta?: unknown) => void;
}

export type TargetArtifact =
  | { kind: "file"; path: string; content: string; executable?: boolean }
  | { kind: "files"; files: Array<{ path: string; content: string; executable?: boolean }> }
  | { kind: "text"; content: string; mimeType: "text/plain" | "text/markdown"; suggestedName: string }
  | { kind: "zip"; buffer: Uint8Array; filename: string }
  | { kind: "command"; command: string; description: string };

export interface TargetAdapter<TConfig = Record<string, never>> {
  /** Unique adapter identifier, e.g. "claude", "cursor", "lovable" */
  readonly id: string;

  /** Human-readable name */
  readonly name: string;

  /** Target format this adapter produces */
  readonly format: string;

  /** Whether this target accepts assets (scripts, hooks) or only text */
  readonly supportsAssets: boolean;

  /** Max body size in characters (undefined = no limit) */
  readonly maxBodySize?: number;

  /** Check whether a skill can be exported to this target without loss */
  checkCoverage(skill: NormalizedSkill): CoverageLevel;

  /** Serialize a skill into the target format */
  serialize(skill: NormalizedSkill, config: TConfig, ctx: TargetAdapterContext): Promise<TargetArtifact>;

  /** Optional: write the artifact to disk (default: no-op, caller handles) */
  writeArtifact?(artifact: TargetArtifact, ctx: TargetAdapterContext): Promise<string | string[]>;
}

/* ------------------------------------------------------------------ */
/*  Adapter registry                                                   */
/* ------------------------------------------------------------------ */

export class AdapterRegistry<TSource extends SourceAdapter = SourceAdapter, TTarget extends TargetAdapter = TargetAdapter> {
  private sources = new Map<string, TSource>();
  private targets = new Map<string, TTarget>();

  registerSource(adapter: TSource): void {
    if (this.sources.has(adapter.id)) {
      throw new Error(`Source adapter "${adapter.id}" is already registered`);
    }
    this.sources.set(adapter.id, adapter);
  }

  registerTarget(adapter: TTarget): void {
    if (this.targets.has(adapter.id)) {
      throw new Error(`Target adapter "${adapter.id}" is already registered`);
    }
    this.targets.set(adapter.id, adapter);
  }

  getSource(id: string): TSource {
    const adapter = this.sources.get(id);
    if (!adapter) throw new Error(`Unknown source adapter: ${id}`);
    return adapter;
  }

  getTarget(id: string): TTarget {
    const adapter = this.targets.get(id);
    if (!adapter) throw new Error(`Unknown target adapter: ${id}`);
    return adapter;
  }

  listSources(): TSource[] {
    return [...this.sources.values()];
  }

  listTargets(): TTarget[] {
    return [...this.targets.values()];
  }
}
