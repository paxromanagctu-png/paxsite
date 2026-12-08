import { requireOpenLogin } from "@/lib/portalGuard";
import AdminSidebar from "@/components/AdminSidebar";
import MotionEffects from "@/components/MotionEffects";

export default async function AdminPortalLayout({ children }) {
  await requireOpenLogin("ADMIN");
  return (
    <div className="portal-shell antialiased min-h-screen flex">
      <AdminSidebar />
      {children}
      <MotionEffects />
    </div>
  );
}
