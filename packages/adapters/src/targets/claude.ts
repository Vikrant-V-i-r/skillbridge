/**
 * Claude Code target adapter.
 *
 * Serializes a NormalizedSkill into the Claude Code skill format:
 *   .claude/skills/<name>/SKILL.md
 *
 * SKILL.md format:
 *   ---
 *   name: <kebab-name>
 *   description: <description>
 *   ---
 *   <body markdown>
 *
 * Assets are written alongside SKILL.md:
 *   .claude/skills/<name>/scripts/<asset-name>
 *   .claude/skills/<name>/references/<asset-name>
 */

import type {
  TargetAdapter,
  TargetAdapterContext,
  TargetArtifact,
} from "@skillbridge/core";
import type { NormalizedSkill, CoverageLevel } from "@skillbridge/core";

export interface ClaudeTargetConfig {
  /** Where to write skill files, default ".claude/skills" */
  outputDir?: string;
  /** Include asset files (scripts, references), default true */
  includeAssets?: boolean;
}

export const claudeTarget: TargetAdapter<ClaudeTargetConfig> = {
  id: "claude",
  name: "Claude Code",
  format: "claude-skill-md",
  supportsAssets: true,

  checkCoverage(skill: NormalizedSkill): CoverageLevel {
    // Claude accepts everything — full fidelity
    return "full";
  },

  async serialize(
    skill: NormalizedSkill,
    config: ClaudeTargetConfig,
    _ctx: TargetAdapterContext
  ): Promise<TargetArtifact> {
    const outputDir = config.outputDir ?? ".claude/skills";
    const skillDir = `${outputDir}/${skill.name}`;
    const files: Array<{ path: string; content: string; executable?: boolean }> = [];

    // 1. SKILL.md
    const frontmatter = [
      "---",
      `name: ${skill.name}`,
      `description: ${JSON.stringify(skill.description)}`,
    ];
    if (skill.version) frontmatter.push(`version: ${skill.version}`);
    frontmatter.push("---", "");

    files.push({
      path: `${skillDir}/SKILL.md`,
      content: frontmatter.join("\n") + skill.body + "\n",
    });

    // 2. Assets
    if (config.includeAssets !== false) {
      for (const script of skill.assets.scripts) {
        files.push({
          path: `${skillDir}/${script.path}`,
          content: script.content ?? "",
          executable: script.path.endsWith(".sh"),
        });
      }
      for (const ref of skill.assets.references) {
        files.push({
          path: `${skillDir}/${ref.path}`,
          content: ref.content ?? "",
        });
      }
    }

    return { kind: "files", files };
  },
};
