/**
 * Continue target adapter.
 *
 * Continue uses .continue/rules/*.md files for skill injection.
 * Format: simple markdown with optional frontmatter.
 */

import type {
  TargetAdapter,
  TargetAdapterContext,
  TargetArtifact,
} from "@skillbridge/core";
import type { NormalizedSkill, CoverageLevel } from "@skillbridge/core";

export interface ContinueTargetConfig {
  outputDir?: string;
}

export const continueTarget: TargetAdapter<ContinueTargetConfig> = {
  id: "continue",
  name: "Continue",
  format: "continue-rules-md",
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
    config: ContinueTargetConfig,
    _ctx: TargetAdapterContext
  ): Promise<TargetArtifact> {
    const outputDir = config.outputDir ?? ".continue/rules";

    const frontmatter = [
      "---",
      `name: ${skill.name}`,
      `description: ${JSON.stringify(skill.description)}`,
      "---",
      "",
    ];

    const header = [
      `# ${skill.displayName ?? skill.name}`,
      "",
      `> Source: ${skill.source.repo}`,
      "",
    ];

    return {
      kind: "file",
      path: `${outputDir}/${skill.name}.md`,
      content: frontmatter.join("\n") + header.join("\n") + skill.body + "\n",
    };
  },
};
