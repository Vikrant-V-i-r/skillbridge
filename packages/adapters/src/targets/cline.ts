/**
 * Cline target adapter.
 *
 * Cline uses .clinerules/ directory with one file per skill.
 * Simple markdown format, no frontmatter.
 */

import type {
  TargetAdapter,
  TargetAdapterContext,
  TargetArtifact,
} from "@skillbridge/core";
import type { NormalizedSkill, CoverageLevel } from "@skillbridge/core";

export interface ClineTargetConfig {
  outputDir?: string;
}

export const clineTarget: TargetAdapter<ClineTargetConfig> = {
  id: "cline",
  name: "Cline",
  format: "clinerules-md",
  supportsAssets: false,

  checkCoverage(skill: NormalizedSkill): CoverageLevel {
    const hasAssets =
      skill.assets.scripts.length > 0 ||
      skill.assets.agents.length > 0;
    return hasAssets ? "partial" : "full";
  },

  async serialize(
    skill: NormalizedSkill,
    config: ClineTargetConfig,
    _ctx: TargetAdapterContext
  ): Promise<TargetArtifact> {
    const outputDir = config.outputDir ?? ".clinerules";

    const header = [
      `# ${skill.displayName ?? skill.name}`,
      "",
      `> Source: ${skill.source.repo} · Skill: ${skill.name}`,
      "",
      skill.description,
      "",
      "---",
      "",
    ];

    return {
      kind: "file",
      path: `${outputDir}/${skill.name}.md`,
      content: header.join("\n") + skill.body + "\n",
    };
  },
};
