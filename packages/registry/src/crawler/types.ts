/**
 * Crawler design (MVP).
 *
 * Goal: continuously discover new skill repos on GitHub, ingest them via
 * the appropriate source adapter, and keep the registry index fresh.
 *
 * Pipeline:
 *   1. discover()  — find candidate repos via GitHub search API
 *   2. classify()  — determine which source adapter can parse each repo
 *   3. ingest()    — fetch files, run source adapter, produce NormalizedSkill[]
 *   4. index()     — store in registry (Postgres + search index)
 *   5. watch()     — subscribe to repo changes (webhooks or polling) for live updates
 *
 * This file is the design + types. Implementation in crawl.ts.
 */

import type { NormalizedSkill } from "@skillbridge/core";

export interface CrawlTarget {
  /** GitHub repo in owner/name format */
  repo: string;
  /** How this repo was discovered */
  discoveredVia:
    | "github-search"
    | "github-trending"
    | "known-curation"
    | "user-submission"
    | "webhook";
  /** When discovered */
  discoveredAt: string;
  /** Star count at discovery (ranking signal) */
  starsAtDiscovery?: number;
}

export interface CrawlJob {
  id: string;
  target: CrawlTarget;
  status: "pending" | "ingesting" | "indexed" | "failed";
  startedAt?: string;
  completedAt?: string;
  error?: string;
  skillsProduced?: number;
}

export interface CrawlStats {
  totalRepos: number;
  totalSkills: number;
  lastCrawlAt: string;
  averageIngestTime: number;
  failureRate: number;
}

/**
 * Search query templates for GitHub's search API.
 * We cycle through these to discover new candidate repos.
 */
export const DISCOVERY_QUERIES = [
  // Direct skill format mentions
  'filename:SKILL.md "Claude"',
  'filename:plugin.json path:.claude-plugin',
  'filename:plugin.json path:.cursor-plugin',
  'filename:plugin.json path:.codex-plugin',
  'filename:skills-lock.json',
  // Conceptual
  '"AI skill" claude code',
  '"agent skill" cursor rules',
  '"claude code" skills directory',
  // Known curations (we expand from here)
  "topic:claude-skills",
  "topic:cursor-rules",
  "topic:ai-agents",
] as const;

export interface RegistryIndex {
  /** Map of skill name → list of skills with that name (across sources) */
  byName: Map<string, NormalizedSkill[]>;
  /** Map of repo → list of skills in that repo */
  byRepo: Map<string, NormalizedSkill[]>;
  /** Map of tag → list of skills with that tag */
  byTag: Map<string, NormalizedSkill[]>;
  /** Full-text search index (simple: array filter for MVP) */
  all: NormalizedSkill[];
}

export function createEmptyIndex(): RegistryIndex {
  return {
    byName: new Map(),
    byRepo: new Map(),
    byTag: new Map(),
    all: [],
  };
}

export function indexSkill(index: RegistryIndex, skill: NormalizedSkill): void {
  index.all.push(skill);

  const nameList = index.byName.get(skill.name) ?? [];
  nameList.push(skill);
  index.byName.set(skill.name, nameList);

  const repoList = index.byRepo.get(skill.source.repo) ?? [];
  repoList.push(skill);
  index.byRepo.set(skill.source.repo, repoList);

  for (const tag of skill.tags) {
    const tagList = index.byTag.get(tag) ?? [];
    tagList.push(skill);
    index.byTag.set(tag, tagList);
  }
}

export function searchIndex(
  index: RegistryIndex,
  query: string,
  limit = 20
): NormalizedSkill[] {
  const q = query.toLowerCase();
  const scored = index.all
    .map((skill) => {
      const haystack = `${skill.name} ${skill.displayName ?? ""} ${skill.description} ${skill.tags.join(" ")}`.toLowerCase();
      const score = haystack.includes(q) ? 1 : 0;
      return { skill, score };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => {
      // Prefer higher star count
      const starDiff = (b.skill.stars ?? 0) - (a.skill.stars ?? 0);
      if (starDiff !== 0) return starDiff;
      return b.score - a.score;
    })
    .slice(0, limit);

  return scored.map((s) => s.skill);
}
