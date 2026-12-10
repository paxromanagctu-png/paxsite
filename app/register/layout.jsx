import { pageMeta } from "@/lib/seo";

const meta = pageMeta(
  "/register",
  "Join Pax Romana GCTU",
  "Catholic student at GCTU? Register to join Pax Romana: get announcements, pay dues online and be part of the community.",
);
export const metadata = { ...meta, title: { absolute: meta.title } };

export default function RegisterLayout({ children }) {
  return children;
}
