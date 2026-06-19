"use client";

import dynamic from "next/dynamic";

/**
 * Client-only wrapper for the SkillConstellationSection.
 *
 * The 3D canvas uses WebGL which can't prerender on the server. This
 * wrapper lets the parent (a server component) import a client component
 * that itself lazy-loads the 3D section with ssr: false.
 */

const SkillConstellationSection = dynamic(
  () =>
    import("@/components/site/skill-constellation").then(
      (m) => m.SkillConstellationSection
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[200vh] border-t border-border-soft bg-bg flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-2 border-cyan/20 border-t-cyan animate-spin" />
      </div>
    ),
  }
);

export function SkillConstellationClient() {
  return <SkillConstellationSection />;
}
