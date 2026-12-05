import { requireOpenLogin } from "@/lib/portalGuard";
import StudentSidebar from "@/components/StudentSidebar";

export default async function StudentPortalLayout({ children }) {
  await requireOpenLogin("STUDENT");
  return (
    <div className="portal-shell antialiased min-h-screen flex">
      <StudentSidebar />
      {children}
    </div>
  );
}
