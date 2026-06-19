/**
 * Superpowers source adapter.
 *
 * Parses obra/superpowers — a Claude Code skills library with 14 skills,
 * each in `skills/<name>/SKILL.md` with YAML frontmatter.
 *
 * Detection signature:
 *   - skills/&#42;/SKILL.md files exist
 *   - .claude-plugin/plugin.json or .cursor-plugin/plugin.json present
 *
 * Output: one NormalizedSkill per SKILL.md file found.
 */

import matter from "gray-matter";
import type {
  SourceAdapter,
  SourceAdapterContext,
} from "@skillbridge/core";
import type { NormalizedSkill } from "@skillbridge/core";
import { SCHEMA_VERSION } from "@skillbridge/core";

export interface SuperpowersConfig {
  /** Repo in owner/name format, default "obra/superpowers" */
  repo?: string;
  /** Git ref, default "main" */
  ref?: string;
  /** Pre-fetched file contents: path → content. The crawler provides this. */
  files?: Map<string, string>;
}

interface SkillMdFrontmatter {
  name?: string;
  description?: string;
}

export const superpowersSource: SourceAdapter<SuperpowersConfig> = {
  id: "superpowers",
  name: "Superpowers",
  format: "claude-skill-md",

  async detect(source: string): Promise<boolean> {
    // Source is either "obra/superpowers" or a local path that looks like the repo
    if (source === "obra/superpowers" || source.startsWith("obra/superpowers")) {
      return true;
    }
    // Local path detection: caller passes pre-fetched files
    // We detect by looking for skills/*/SKILL.md pattern in keys
    return false;
  },

  async ingest(
    source: string,
    config: SuperpowersConfig,
    ctx: SourceAdapterContext
  ): Promise<NormalizedSkill[]> {
    const repo = config.repo ?? "obra/superpowers";
    const ref = config.ref ?? "main";
    const files = config.files ?? new Map<string, string>();

    if (files.size === 0) {
      ctx.log?.("warn", `Superpowers adapter: no files provided for ${source}`);
      return [];
    }

    // Find all SKILL.md files under skills/*/
    const skillMdPaths = [...files.keys()].filter(
      (p) => /^skills\/[^/]+\/SKILL\.md$/.test(p)
    );

    ctx.log?.("info", `Superpowers: found ${skillMdPaths.length} skills in ${repo}`);

    const skills: NormalizedSkill[] = [];

    for (const skillMdPath of skillMdPaths) {
      const content = files.get(skillMdPath);
      if (!content) continue;

      try {
        const skill = parseSkillMd(content, repo, ref, skillMdPath, files);
        if (skill) skills.push(skill);
      } catch (err) {
        ctx.log?.(
          "warn",
          `Superpowers: failed to parse ${skillMdPath}: ${(err as Error).message}`
        );
      }
    }

    return skills;
  },
};

function parseSkillMd(
  content: string,
  repo: string,
  ref: string,
  skillMdPath: string,
  allFiles: Map<string, string>
): NormalizedSkill | null {
  const { data: frontmatter, content: body } = matter(content) as {
    data: SkillMdFrontmatter;
    content: string;
  };

  const name = frontmatter.name ?? deriveNameFromPath(skillMdPath);
  const description = frontmatter.description?.trim();
  if (!description || description.length < 10) {
    throw new Error(`Skill ${name}: missing or too-short description`);
  }

  // Discover assets in the same skill directory
  const skillDir = skillMdPath.replace(/SKILL\.md$/, "");
  const scripts: NormalizedSkill["assets"]["scripts"] = [];
  const references: NormalizedSkill["assets"]["references"] = [];

  for (const [filePath, fileContent] of allFiles.entries()) {
    if (filePath === skillMdPath) continue;
    if (!filePath.startsWith(skillDir)) continue;

    if (filePath.includes("scripts/") || filePath.endsWith(".sh") || filePath.endsWith(".js") || filePath.endsWith(".ts")) {
      scripts.push({
        path: filePath.slice(skillDir.length),
        type: filePath.endsWith(".sh") ? "text/x-shellscript" : "text/javascript",
        size: fileContent.length,
        content: fileContent,
      });
    } else if (filePath.endsWith(".md")) {
      references.push({
        path: filePath.slice(skillDir.length),
        type: "text/markdown",
        size: fileContent.length,
        content: fileContent,
      });
    }
  }

  // SHA-256 of the body for integrity (sync API for small content)
  const hash = sha256Hex(body);

  return {
    schemaVersion: SCHEMA_VERSION,
    name,
    displayName: titleCase(name),
    description,
    body: body.trim(),
    tags: deriveTags(name, description),
    assets: {
      scripts,
      agents: [],
      references,
      hooks: [],
    },
    source: {
      type: "github",
      repo,
      ref,
      path: skillDir,
      format: "claude-skill-md",
      hash,
      ingestedAt: new Date().toISOString(),
    },
    coverage: {},
  };
}

function deriveNameFromPath(path: string): string {
  const match = path.match(/skills\/([^/]+)\//);
  return match?.[1] ?? "unknown";
}

function titleCase(kebab: string): string {
  return kebab
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function deriveTags(name: string, description: string): string[] {
  const text = `${name} ${description}`.toLowerCase();
  const tagMap: Record<string, string[]> = {
    test: ["testing"],
    tdd: ["testing", "tdd"],
    debug: ["debugging"],
    brainstorm: ["planning", "design"],
    plan: ["planning"],
    review: ["review", "quality"],
    git: ["git", "workflow"],
    agent: ["agents", "subagents"],
    skill: ["meta"],
  };
  const tags = new Set<string>();
  for (const [keyword, tagList] of Object.entries(tagMap)) {
    if (text.includes(keyword)) {
      tagList.forEach((t) => tags.add(t));
    }
  }
  return [...tags];
}

/**
 * SHA-256 hex hash using Web Crypto (works in Node, Bun, browsers, Workers).
 * Synchronous wrapper using `crypto.subtle.digest` requires async; we use
 * Bun/Node's `crypto` module synchronously when available.
 */
function sha256Hex(input: string): string {
  // Bun and Node both expose this synchronously
  const { createHash } = require("node:crypto") as typeof import("node:crypto");
  return createHash("sha256").update(input).digest("hex");
}
