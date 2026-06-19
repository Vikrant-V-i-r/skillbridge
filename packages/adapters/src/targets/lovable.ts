/**
 * Lovable target adapter.
 *
 * Lovable doesn't have a file format — skills are pasted as a system prompt
 * into the project's "Custom Instructions" textarea in the Lovable UI.
 *
 * Output: a single text blob the user copies + pastes.
 *
 * Lossy: scripts, agents, hooks are dropped (Lovable can't execute them).
 * References (markdown docs) are inlined as collapsed sections.
 */

import type {
  TargetAdapter,
  TargetAdapterContext,
  TargetArtifact,
} from "@skillbridge/core";
import type { NormalizedSkill, CoverageLevel } from "@skillbridge/core";

export interface LovableTargetConfig {
  /** Include source attribution header, default true */
  includeAttribution?: boolean;
  /** Inline reference docs as collapsed sections, default true */
  inlineReferences?: boolean;
}

export const lovableTarget: TargetAdapter<LovableTargetConfig> = {
  id: "lovable",
  name: "Lovable",
  format: "lovable-system-prompt",
  supportsAssets: false,
  maxBodySize: 8000, // Lovable's textarea soft limit

  checkCoverage(skill: NormalizedSkill): CoverageLevel {
    const hasAssets =
      skill.assets.scripts.length > 0 ||
      skill.assets.agents.length > 0 ||
      skill.assets.hooks.length > 0;
    const hasReferences = skill.assets.references.length > 0;

    if (!hasAssets && !hasReferences) return "full";
    if (hasAssets) return "partial";
    return "full"; // References can be inlined losslessly
  },

  async serialize(
    skill: NormalizedSkill,
    config: LovableTargetConfig,
    _ctx: TargetAdapterContext
  ): Promise<TargetArtifact> {
    const parts: string[] = [];

    if (config.includeAttribution !== false) {
      parts.push(
        `# Skill: ${skill.displayName ?? skill.name}`,
        `> Exported from SkillBridge · Source: ${skill.source.repo}`,
        `> Skill: ${skill.name} · Hash: ${skill.source.hash.slice(0, 16)}`,
        ""
      );
    }

    parts.push(`## ${skill.displayName ?? skill.name}`, "");
    parts.push(skill.description, "");
    parts.push("---", "");
    parts.push(skill.body);

    // Inline references if requested and present
    if (config.inlineReferences !== false && skill.assets.references.length > 0) {
      parts.push("", "---", "");
      parts.push("## Reference Docs", "");
      for (const ref of skill.assets.references) {
        parts.push(`<details><summary>${ref.path}</summary>`, "");
        parts.push("```markdown");
        parts.push(ref.content ?? "");
        parts.push("```", "");
        parts.push("</details>", "");
      }
    }

    const content = parts.join("\n");

    // Truncate if exceeds max size (with note)
    const finalContent =
      content.length > (lovableTarget.maxBodySize ?? 8000)
        ? content.slice(0, (lovableTarget.maxBodySize ?? 8000) - 200) +
          "\n\n[... truncated by SkillBridge — full skill at skillbridge.dev/skills/" +
          skill.name +
          "]"
        : content;

    return {
      kind: "text",
      content: finalContent,
      mimeType: "text/markdown",
      suggestedName: `${skill.name}-lovable.md`,
    };
  },
};
