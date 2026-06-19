/**
 * Seed registry — bundled skill data for offline CLI use.
 *
 * This is a static JSON file generated from real skill repos
 * (Superpowers, Caveman, ECC sample). It's bundled with the CLI so
 * `skillbridge install` works without a live crawler.
 *
 * In production (Phase 1.5+), the CLI fetches from the live SkillBridge
 * API instead. The seed is the fallback / offline mode.
 */

import seedData from "./data/seed-registry.json" with { type: "json" };
import type { NormalizedSkill } from "@skillbridge/core";

export interface SeedRegistry {
  schemaVersion: string;
  generatedAt: string;
  totalSkills: number;
  sources: Array<{ id: string; repo: string; skills: number }>;
  skills: NormalizedSkill[];
}

export const seedRegistry: SeedRegistry = seedData as SeedRegistry;

/**
 * Fetch a skill by name from the seed registry.
 * Returns the first match (skills are unique by name across sources).
 */
export function fetchSkillByName(name: string): NormalizedSkill | null {
  const lower = name.toLowerCase();
  const skill = seedRegistry.skills.find((s) => s.name.toLowerCase() === lower);
  return skill ?? null;
}

/**
 * Search skills by query string. Matches name, displayName, description, tags.
 * Returns ranked by star count (descending).
 */
export function searchSkills(query: string, limit = 20): NormalizedSkill[] {
  if (!query.trim()) {
    return seedRegistry.skills.slice(0, limit);
  }
  const q = query.toLowerCase();
  const tokens = q.split(/\s+/).filter(Boolean);

  return seedRegistry.skills
    .map((skill) => {
      const haystack = `${skill.name} ${skill.displayName ?? ""} ${skill.description} ${skill.tags.join(" ")}`.toLowerCase();
      // Score: how many query tokens match?
      const score = tokens.reduce((acc, t) => (haystack.includes(t) ? acc + 1 : acc), 0);
      return { skill, score };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => {
      // Higher score wins; tie-break by stars
      if (b.score !== a.score) return b.score - a.score;
      return (b.skill.stars ?? 0) - (a.skill.stars ?? 0);
    })
    .slice(0, limit)
    .map((s) => s.skill);
}

/**
 * List all skills in the seed, grouped by source repo.
 */
export function listSkillsBySource(): Map<string, NormalizedSkill[]> {
  const byRepo = new Map<string, NormalizedSkill[]>();
  for (const skill of seedRegistry.skills) {
    const list = byRepo.get(skill.source.repo) ?? [];
    list.push(skill);
    byRepo.set(skill.source.repo, list);
  }
  return byRepo;
}

/**
 * Registry stats for the dashboard.
 */
export function getRegistryStats() {
  return {
    totalSkills: seedRegistry.totalSkills,
    totalSources: seedRegistry.sources.length,
    sources: seedRegistry.sources,
    generatedAt: seedRegistry.generatedAt,
  };
}
