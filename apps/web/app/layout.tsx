import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";

import { FontPreloads } from "@/components/SiteChrome";
import { landing } from "@/lib/content";
import { t } from "@/lib/copy";
import { sky } from "@/lib/palette";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// Proof of ownership for the search engines' own consoles, which is where
// "is this page indexed, and for what" gets answered. Each is a string the
// console hands out; unset, no tag is written.
const GOOGLE_VERIFICATION = process.env.GOOGLE_SITE_VERIFICATION?.trim();
const BING_VERIFICATION = process.env.BING_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  // What every relative address in a page's metadata is resolved against:
  // canonical links, the preview image. Without it they are left relative,
  // and a relative canonical link is one a crawler is free to misread.
  metadataBase: new URL(SITE_URL),
  title: { default: landing.metaTitle, template: `%s · ${t.appName}` },
  description: t.description,
  applicationName: t.appName,
  openGraph: { type: "website", siteName: t.appName, locale: "en_US" },
  twitter: { card: "summary_large_image" },
  verification: {
    google: GOOGLE_VERIFICATION || undefined,
    other: BING_VERIFICATION ? { "msvalidate.01": BING_VERIFICATION } : undefined,
  },
  // What kind of site this is, said the way the design kit's checks read it.
  other: { "page-type": "software", "site-kind": "software" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // No maximumScale and no userScalable=false: pinch-to-zoom is how some
  // people read, and a page that forbids it has decided they should not.
  // One ground, dark, whatever the device prefers: the evening sky.
  themeColor: sky.ground,
  colorScheme: "dark",
};

/**
 * The design kit (public/assets, the design skill's page kit, unmodified),
 * loaded into the cascade layer "kit" so that the site's own classes and
 * every Tailwind utility win over it, while it wins over Tailwind's reset.
 * The layer order is declared first here and again first in globals.css,
 * so whichever the browser meets first sets the same order. The files are
 * the kit's own, in the kit's own order.
 *
 * Then the palette and the dealt type, after the kit's files and outside any
 * layer, so they win over the kit's defaults (layout.css resets --ly-scale
 * on :root). The palette is Evening sky (lib/palette.ts, where every colour
 * is written once): the kit's own tokens first (--p-*, and the lit ground
 * behind a drawn piece of the game, --ground-*), then the site's (the tones
 * the kit has no word for). app/globals.css turns them into the tokens a
 * stylesheet names.
 */
const KIT_FILES = [
  "system.css",
  "ui/cards.css",
  "motion/motion.css",
  "backgrounds/backgrounds.css",
  "layout/layout.css",
  "icons/icon.css",
];

const KIT_STYLE = `@layer theme, base, kit, components, utilities;
${KIT_FILES.map((file) => `@import url("/assets/${file}") layer(kit);`).join("\n")}
:root {
  --p-bg: ${sky.ground}; --p-surface: ${sky.panel}; --p-ink: ${sky.ink}; --p-muted: ${sky.muted};
  --p-accent: ${sky.accent}; --p-accent-ink: ${sky.accentInk}; --p-action: ${sky.accent}; --p-action-ink: ${sky.accentInk};
  --p-inv-bg: ${sky.cloud}; --p-inv-surface: ${sky.cloudPanel}; --p-inv-ink: ${sky.cloudInk}; --p-inv-muted: ${sky.cloudMuted};
  --p-inv-accent: ${sky.cloudInk}; --p-inv-accent-ink: ${sky.cloud}; --p-inv-action: ${sky.cloudInk}; --p-inv-action-ink: ${sky.cloud};
  --ground-bg: ${sky.lit}; --ground-surface: ${sky.litHigh}; --ground-ink: ${sky.litInk}; --ground-muted: ${sky.litMuted}; --ground-accent: ${sky.litTone};
  --p-horizon: ${sky.horizon}; --p-raised: ${sky.raised}; --p-night: ${sky.night};
  --p-no: ${sky.no}; --p-no-mark: ${sky.noMark}; --p-danger: ${sky.danger}; --p-warn: ${sky.warn};
  --p-series-1: ${sky.series[0]}; --p-series-2: ${sky.series[1]}; --p-series-3: ${sky.series[2]}; --p-series-4: ${sky.series[3]};
  --font-display: "Schibsted Grotesk", system-ui, sans-serif;
  --font-text: "Schibsted Grotesk", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
  --display-weight: 400;
  --display-tracking: -0.035em;
  --display-tracking-xl: -0.042em;
  --ly-scale: 0.98;
}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The kit's switches, as the deal set them: the kind of page, round
    // corners and pill buttons, solid buttons, the lit ground behind UI
    // panels, the hover and press layer on, and a dark page (which keeps the
    // dark footer dark; the kit's script would set it, and runs on one page).
    // No m-enter here: the hero's entrance belongs to the one page that
    // loads the kit's motion script, so no other page can hide its words
    // waiting for a script that never comes.
    // suppressHydrationWarning: on the front page the kit's head line adds
    // classes to <html> before React hydrates. It covers this one element's
    // attributes only, never anything inside it.
    <html
      suppressHydrationWarning
      lang="en"
      data-type="software"
      data-radius="round"
      data-buttons="solid"
      data-ground="sky"
      data-motion=""
      data-tone="light"
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: KIT_STYLE }} />
      </head>
      <body className="flex min-h-dvh flex-col antialiased">
        {/* The first stop for the Tab key on every page, the game's too. It
            stays out of sight until then, and shows over the logo. */}
        <a className="skip-link" href="#main">
          {t.skipToContent}
        </a>
        {/* Draws nothing: the two Latin faces every page draws first, asked
            for at the top of the head beside the stylesheets. */}
        <FontPreloads />
        {children}
        {/* Page views, counted by the host without cookies and without
            identifying anybody: see /privacy. Only where the host provides
            it: anywhere else the script it loads does not exist. */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
