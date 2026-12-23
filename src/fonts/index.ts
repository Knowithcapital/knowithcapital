import localFont from "next/font/local";

// The fonts are kept in this folder so that a build never depends on Google Fonts.
// Google sometimes answers with a link that Next.js 16.2 cannot read, and the
// deployment then fails (https://github.com/vercel/next.js/issues/99114).

// Fraunces and Manrope hold all their weights in one file. Each weight is still listed
// on its own, as Google does: headings ask for 450 and must keep showing as 500.

// Display font (Fraunces)
export const fraunces = localFont({
  src: [
    { path: "./fraunces.woff2", weight: "400", style: "normal" },
    { path: "./fraunces.woff2", weight: "500", style: "normal" },
    { path: "./fraunces.woff2", weight: "600", style: "normal" },
    { path: "./fraunces-italic.woff2", weight: "400", style: "italic" },
    { path: "./fraunces-italic.woff2", weight: "500", style: "italic" },
    { path: "./fraunces-italic.woff2", weight: "600", style: "italic" },
  ],
  variable: "--font-display",
  adjustFontFallback: "Times New Roman",
});

// Body font (Manrope)
export const manrope = localFont({
  src: [
    { path: "./manrope.woff2", weight: "400", style: "normal" },
    { path: "./manrope.woff2", weight: "500", style: "normal" },
    { path: "./manrope.woff2", weight: "600", style: "normal" },
    { path: "./manrope.woff2", weight: "700", style: "normal" },
    { path: "./manrope.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-body",
});

// Number font (IBM Plex Mono). The dashboard needs its own variable name because
// Tailwind already uses --font-mono there.
export const ibmMono = localFont({
  src: [
    { path: "./mono-400.woff2", weight: "400", style: "normal" },
    { path: "./mono-500.woff2", weight: "500", style: "normal" },
    { path: "./mono-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-mono",
});

export const ibmMonoDashboard = localFont({
  src: [
    { path: "./mono-400.woff2", weight: "400", style: "normal" },
    { path: "./mono-500.woff2", weight: "500", style: "normal" },
    { path: "./mono-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-brand-mono",
});
