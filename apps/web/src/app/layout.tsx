import type { Metadata } from "next";
import "@/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://skillbridge.dev"),
  title: "SkillBridge — The live index of every AI skill on GitHub",
  description:
    "Stop hunting for AI skills on GitHub. SkillBridge indexes them all, keeps them live, and installs any of them into any AI builder with one command.",
  applicationName: "SkillBridge",
  authors: [{ name: "SkillBridge" }],
  keywords: [
    "AI skills",
    "Claude Code",
    "Cursor",
    "MCP",
    "skill registry",
    "AI builder",
    "Lovable",
    "Base44",
    "v0",
    "emergent",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://skillbridge.dev",
    title: "SkillBridge — The live index of every AI skill on GitHub",
    description:
      "Stop hunting for AI skills on GitHub. SkillBridge indexes them all, keeps them live, and installs any of them into any AI builder with one command.",
    siteName: "SkillBridge",
  },
  twitter: {
    card: "summary_large_image",
    title: "SkillBridge",
    description:
      "The live index of every AI skill on GitHub. One command installs any skill into any AI builder.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
