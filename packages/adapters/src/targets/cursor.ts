/**
 * Cursor target adapter.
 *
 * Serializes a NormalizedSkill into Cursor's .mdc rules format:
 *   .cursor/rules/<name>.mdc
 *
 * .mdc frontmatter:
 *   ---
 *   description: <description>
 *   globs: ["**&#47;*"]  (or specific globs from triggers)
 *   alwaysApply: false
 *   ---
 *   <body markdown>
 *
 * Note: Cursor doesn't support assets (scripts/agents) — only markdown body.
 */

import type {
  TargetAdapter,
  TargetAdapterContext,
  TargetArtifact,
} from "@skillbridge/core";
import type { NormalizedSkill, CoverageLevel } from "@skillbridge/core";

export interface CursorTargetConfig {
  /** Where to write rule files, default ".cursor/rules" */
  outputDir?: string;
  /** File extension, default ".mdc" */
  extension?: string;
}

export const cursorTarget: TargetAdapter<CursorTargetConfig> = {
  id: "cursor",
  name: "Cursor",
  format: "cursor-rules-mdc",
  supportsAssets: false,

  checkCoverage(skill: NormalizedSkill): CoverageLevel {
    const hasAssets =
      skill.assets.scripts.length > 0 ||
      skill.assets.agents.length > 0 ||
      skill.assets.hooks.length > 0;
    return hasAssets ? "partial" : "full";
  },

  async serialize(
    skill: NormalizedSkill,
    config: CursorTargetConfig,
    _ctx: TargetAdapterContext
  ): Promise<TargetArtifact> {
    const outputDir = config.outputDir ?? ".cursor/rules";
    const ext = config.extension ?? ".mdc";

    const globs = skill.triggers?.globs ?? ["**/*"];
    const alwaysApply = skill.triggers?.alwaysApply ?? false;

    const frontmatter = [
      "---",
      `description: ${JSON.stringify(skill.description)}`,
      `globs: ${JSON.stringify(globs)}`,
      `alwaysApply: ${alwaysApply}`,
      "---",
      "",
    ];

    const header = [
      `# ${skill.displayName ?? skill.name}`,
      "",
      `> Source: ${skill.source.repo}/${skill.source.path}  `,
      `> Skill: ${skill.name} · Format: claude-skill-md → cursor-rules-mdc`,
      "",
    ];

    return {
      kind: "file",
      path: `${outputDir}/${skill.name}${ext}`,
      content: frontmatter.join("\n") + header.join("\n") + skill.body + "\n",
    };
  },
};
