// The picture shown when a link to the site is shared: in a text message (phones that
// preview links), WhatsApp, Facebook, X. Next.js adds it to every page as og:image.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Pax Romana GCTU: Catholic students at Ghana Communication Technology University";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const logo = await readFile(path.join(process.cwd(), "public/icons/android-chrome-512x512.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 56,
          padding: "0 90px",
          background: "#031636",
          color: "#ffffff",
          fontFamily: "serif",
        }}
      >
        <img src={logoSrc} width={260} height={260} style={{ borderRadius: 130, background: "#ffffff" }} alt="" />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 30, letterSpacing: 6, color: "#e9c349", fontFamily: "sans-serif", fontWeight: 700 }}>PAX ROMANA GCTU</div>
          <div style={{ fontSize: 64, lineHeight: 1.1, marginTop: 18, maxWidth: 700 }}>Catholic students at GCTU</div>
          <div style={{ width: 120, height: 6, background: "#e9c349", marginTop: 30, borderRadius: 3 }} />
          <div style={{ fontSize: 30, marginTop: 30, color: "#d6dbe6", fontFamily: "sans-serif" }}>Liberation For Peace</div>
        </div>
      </div>
    ),
    size,
  );
}
