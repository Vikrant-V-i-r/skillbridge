/**
 * @skillbridge/core
 *
 * The canonical NormalizedSkill schema and adapter contracts that every
 * SkillBridge source adapter (parse from external) and target adapter
 * (serialize to platform) implements.
 */

export * from "./schema/index.js";
export * from "./adapters/index.js";
export * from "./types/index.js";

export const CORE_VERSION = "0.0.1" as const;
