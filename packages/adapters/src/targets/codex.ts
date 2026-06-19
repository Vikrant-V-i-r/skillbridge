/**
 * Codex (OpenAI) target adapter.
 *
 * Serializes a NormalizedSkill into the OpenAI Codex plugin format:
 *   .codex-plugin/plugin.json     (manifest)
 *   AGENTS.md                      (skill body, appended to project's AGENTS.md)
 *
 * Codex uses plugin.json for discovery and AGENTS.md as the instruction file.
 */

import type {
  TargetAdapter,
  TargetAdapterContext,
  TargetArtifact,
} from "@skillbridge/core";
import type { NormalizedSkill, CoverageLevel } from "@skillbridge/core";

export interface CodexTargetConfig {
  /** Where to write the plugin manifest, default ".codex-plugin" */
  outputDir?: string;
  /** Include assets as separate files, default true */
  includeAssets?: boolean;
}

export const codexTarget: TargetAdapter<CodexTargetConfig> = {
  id: "codex",
  name: "Codex",
  format: "codex-plugin",
  supportsAssets: true,

  checkCoverage(_skill: NormalizedSkill): CoverageLevel {
    return "full";
  },

  async serialize(
    skill: NormalizedSkill,
    config: CodexTargetConfig,
    _ctx: TargetAdapterContext
  ): Promise<TargetArtifact> {
    const outputDir = config.outputDir ?? ".codex-plugin";
    const files: Array<{ path: string; content: string; executable?: boolean }> = [];

    // 1. plugin.json manifest
    const manifest = {
      name: skill.name,
      displayName: skill.displayName ?? skill.name,
      description: skill.description,
      version: skill.version ?? "0.0.1",
      author: skill.author ?? { name: skill.source.repo.split("/")[0] ?? "unknown" },
      license: skill.license ?? "MIT",
      homepage: `https://github.com/${skill.source.repo}`,
      skills: "./skills/",
    };
    files.push({
      path: `${outputDir}/plugin.json`,
      content: JSON.stringify(manifest, null, 2) + "\n",
    });

    // 2. Skill body in AGENTS.md (Codex reads this as instructions)
    const agentsMd = [
      `# ${skill.displayName ?? skill.name}`,
      "",
      `> Source: ${skill.source.repo} · Skill: ${skill.name}`,
      "",
      skill.description,
      "",
      "---",
      "",
      skill.body,
      "",
    ].join("\n");
    files.push({
      path: `${outputDir}/skills/${skill.name}/AGENTS.md`,
      content: agentsMd,
    });

    // 3. Assets
    if (config.includeAssets !== false) {
      for (const script of skill.assets.scripts) {
        files.push({
          path: `${outputDir}/skills/${skill.name}/${script.path}`,
          content: script.content ?? "",
          executable: script.path.endsWith(".sh"),
        });
      }
      for (const ref of skill.assets.references) {
        files.push({
          path: `${outputDir}/skills/${skill.name}/${ref.path}`,
          content: ref.content ?? "",
        });
      }
    }

    return { kind: "files", files };
  },
};
