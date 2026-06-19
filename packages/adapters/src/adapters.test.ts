import { describe, expect, it } from "bun:test";
import { claudeTarget } from "./targets/claude.js";
import { cursorTarget } from "./targets/cursor.js";
import { lovableTarget } from "./targets/lovable.js";
import type { NormalizedSkill } from "@skillbridge/core";
import { SCHEMA_VERSION } from "@skillbridge/core";

const skill: NormalizedSkill = {
  schemaVersion: SCHEMA_VERSION,
  name: "brainstorming",
  displayName: "Brainstorming",
  description: "Use this before any creative work — creating features, building components.",
  body: "# Brainstorming\n\nHelp turn ideas into designs.",
  tags: ["planning"],
  assets: {
    scripts: [
      {
        path: "scripts/setup.sh",
        type: "text/x-shellscript",
        content: "#!/bin/bash\necho hi",
      },
    ],
    agents: [],
    references: [],
    hooks: [],
  },
  source: {
    type: "github",
    repo: "obra/superpowers",
    ref: "main",
    path: "skills/brainstorming/",
    format: "claude-skill-md",
    hash: "a".repeat(64),
    ingestedAt: "2026-06-19T09:00:00.000Z",
  },
  coverage: {},
};

describe("claudeTarget", () => {
  it("reports full coverage (assets supported)", () => {
    expect(claudeTarget.checkCoverage(skill)).toBe("full");
  });

  it("serializes to SKILL.md with frontmatter", async () => {
    const artifact = await claudeTarget.serialize(skill, {}, {});
    expect(artifact.kind).toBe("files");
    if (artifact.kind !== "files") return;

    const skillMd = artifact.files.find((f) => f.path.endsWith("SKILL.md"));
    expect(skillMd).toBeDefined();
    expect(skillMd?.content).toContain("---");
    expect(skillMd?.content).toContain("name: brainstorming");
    expect(skillMd?.content).toContain(skill.body);
  });

  it("includes script assets as separate files", async () => {
    const artifact = await claudeTarget.serialize(skill, {}, {});
    if (artifact.kind !== "files") return;
    const script = artifact.files.find((f) => f.path.endsWith("setup.sh"));
    expect(script).toBeDefined();
    expect(script?.executable).toBe(true);
  });
});

describe("cursorTarget", () => {
  it("reports partial coverage when assets exist", () => {
    expect(cursorTarget.checkCoverage(skill)).toBe("partial");
  });

  it("serializes to a single .mdc file with frontmatter", async () => {
    const artifact = await cursorTarget.serialize(skill, {}, {});
    expect(artifact.kind).toBe("file");
    if (artifact.kind !== "file") return;
    expect(artifact.path).toBe(".cursor/rules/brainstorming.mdc");
    expect(artifact.content).toContain("description:");
    expect(artifact.content).toContain("globs:");
    expect(artifact.content).toContain("alwaysApply:");
  });
});

describe("lovableTarget", () => {
  it("reports partial coverage when scripts exist", () => {
    expect(lovableTarget.checkCoverage(skill)).toBe("partial");
  });

  it("produces a text artifact with attribution", async () => {
    const artifact = await lovableTarget.serialize(skill, {}, {});
    expect(artifact.kind).toBe("text");
    if (artifact.kind !== "text") return;
    expect(artifact.content).toContain("Skill: brainstorming");
    expect(artifact.content).toContain(skill.body);
    expect(artifact.mimeType).toBe("text/markdown");
  });
});
