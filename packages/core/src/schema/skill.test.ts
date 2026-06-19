import { describe, expect, it } from "bun:test";
import { NormalizedSkillSchema, SCHEMA_VERSION, parseSkill } from "@skillbridge/core";
import type { NormalizedSkill } from "@skillbridge/core";

const validSkill: NormalizedSkill = {
  schemaVersion: SCHEMA_VERSION,
  name: "brainstorming",
  displayName: "Brainstorming",
  description:
    "You MUST use this before any creative work — creating features, building components, adding functionality, or modifying behavior.",
  body: "# Brainstorming\n\nHelp turn ideas into fully formed designs...",
  tags: ["planning", "design"],
  assets: {
    scripts: [],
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

describe("NormalizedSkillSchema", () => {
  it("accepts a valid skill", () => {
    const result = NormalizedSkillSchema.safeParse(validSkill);
    expect(result.success).toBe(true);
  });

  it("rejects non-kebab-case names", () => {
    const bad = { ...validSkill, name: "Brainstorming" };
    const result = NormalizedSkillSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects short descriptions", () => {
    const bad = { ...validSkill, description: "short" };
    const result = NormalizedSkillSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects invalid hash format", () => {
    const bad = {
      ...validSkill,
      source: { ...validSkill.source, hash: "not-a-hash" },
    };
    const result = NormalizedSkillSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("parseSkill returns the skill on valid input", () => {
    const result = parseSkill(validSkill);
    expect(result.name).toBe("brainstorming");
  });

  it("parseSkill throws on invalid input", () => {
    expect(() => parseSkill({ ...validSkill, name: "Bad Name" })).toThrow();
  });
});
