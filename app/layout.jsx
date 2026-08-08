import "./globals.css";
import AuthProvider from "@/components/AuthProvider";

export const metadata = {
  title: {
    default: "Pax Romana GCTU",
    template: "%s | Pax Romana GCTU",
  },
  description:
    "The Catholic students' community at Ghana Communication Technology University — faith, fellowship, and academic excellence.",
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
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}