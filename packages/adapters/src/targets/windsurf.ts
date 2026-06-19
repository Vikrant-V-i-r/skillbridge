/**
 * Windsurf target adapter.
 *
 * Windsurf (Codeium) uses .windsurfrules file (single file) or
 * .windsurf/rules/*.md (per-rule, like Cursor).
 * We use the per-rule format for granular installation.
 */

import type {
  TargetAdapter,
  TargetAdapterContext,
  TargetArtifact,
} from "@skillbridge/core";
import type { NormalizedSkill, CoverageLevel } from "@skillbridge/core";

export interface WindsurfTargetConfig {
  outputDir?: string;
}

export const windsurfTarget: TargetAdapter<WindsurfTargetConfig> = {
  id: "windsurf",
  name: "Windsurf",
  format: "windsurf-rules-md",
  supportsAssets: false,

  checkCoverage(skill: NormalizedSkill): CoverageLevel {
    const hasAssets =
      skill.assets.scripts.length > 0 ||
      skill.assets.agents.length > 0;
    return hasAssets ? "partial" : "full";
  },

  async serialize(
    skill: NormalizedSkill,
    config: WindsurfTargetConfig,
    _ctx: TargetAdapterContext
  ): Promise<TargetArtifact> {
    const outputDir = config.outputDir ?? ".windsurf/rules";

    const frontmatter = [
      "---",
      `trigger: always_on_request`,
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
