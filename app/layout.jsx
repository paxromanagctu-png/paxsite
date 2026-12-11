import "./globals.css";
import AuthProvider from "@/components/AuthProvider";
import OrganizationSchema from "@/components/OrganizationSchema";
import localFont from "next/font/local";
import { SITE_URL } from "@/lib/seo";

// Fonts are stored in the project (app/fonts, from Fontsource, OFL licence), only the
// weights we use. Builds therefore never download them from Google: a Google Fonts
// hiccup used to fail the whole Vercel build ("An error occurred in next/font").
const inter = localFont({
  src: [
    { path: "./fonts/inter-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/inter-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
});
const playfair = localFont({
  src: [
    { path: "./fonts/playfair-display-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/playfair-display-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "./fonts/playfair-display-latin-600-italic.woff2", weight: "600", style: "italic" },
    { path: "./fonts/playfair-display-latin-700-italic.woff2", weight: "700", style: "italic" },
  ],
  variable: "--font-playfair",
  display: "swap",
});
// Icons: only the ones the site uses (scripts/icons.mjs keeps this file up to date).
// "block" hides icon names like "arrow_forward" for the moment before the font loads.
const icons = localFont({
  src: "./fonts/material-symbols.woff2",
  variable: "--font-icons",
  display: "block",
  adjustFontFallback: false,
});

// The public address (lib/seo.js). Preview deployments use their own address so
// their share images load.
const baseUrl =
  process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : SITE_URL;

export const metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "Pax Romana GCTU | Catholic Students Union",
    template: "%s | Pax Romana GCTU",
  },
  description:
    "The Catholic students' community at Ghana Communication Technology University — faith, fellowship, and academic excellence.",
  keywords: [
    "Pax Romana GCTU",
    "IMCS Ghana",
    "Catholic Students GCTU",
    "Ghana Communication Technology University Catholic Union",
    "Pax GCTU",
  ],
  authors: [{ name: "Pax Romana GCTU" }],
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-48x48.png", sizes: "48x48", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    title: "Pax Romana GCTU | Faith & Academic Excellence",
    description:
      "Welcome to the Catholic students' community at Ghana Communication Technology University.",
    url: baseUrl,
    siteName: "Pax Romana GCTU",
    type: "website",
    locale: "en_GH",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pax Romana GCTU",
    description: "Official platform for Catholic students at GCTU.",
  },
  // Search Console "HTML tag" check, if you verify that way instead of by DNS.
  ...(process.env.GOOGLE_SITE_VERIFICATION && {
    verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
  }),
  other: {
    "msapplication-config": "/browserconfig.xml",
    // Bing Webmaster Tools check. Public by design; leave it in so the site stays verified.
    "msvalidate.01": "04A47CC26B9B6416C7D77667B76719E2",
  },
};

export const viewport = {
  themeColor: "#031636",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`scroll-smooth ${inter.variable} ${playfair.variable} ${icons.variable}`}>
      <body className="bg-background text-on-background font-body-md antialiased">
        <OrganizationSchema baseUrl={baseUrl} />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}