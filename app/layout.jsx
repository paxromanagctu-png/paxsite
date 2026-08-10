import "./globals.css";
import AuthProvider from "@/components/AuthProvider";
import OrganizationSchema from "@/components/OrganizationSchema";

// Dynamically gets domain (Works on Vercel, localhost, or custom domain like paxromanagctu.org)
const baseUrl = process.env.NEXT_PUBLIC_SITE_URL
  ? process.env.NEXT_PUBLIC_SITE_URL.startsWith("http")
    ? process.env.NEXT_PUBLIC_SITE_URL
    : `https://${process.env.NEXT_PUBLIC_SITE_URL}`
  : process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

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
  },
  twitter: {
    card: "summary_large_image",
    title: "Pax Romana GCTU",
    description: "Official platform for Catholic students at GCTU.",
  },
  other: {
    "msapplication-config": "/browserconfig.xml",
  },
};

export const viewport = {
  themeColor: "#031636",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-background text-on-background font-body-md antialiased">
        <OrganizationSchema baseUrl={baseUrl} />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}