import StudentSidebar from "@/components/StudentSidebar";

export default function StudentPortalLayout({ children }) {
  return (
    <div className="antialiased min-h-screen flex">
      <StudentSidebar />
      {children}
    </div>
  );
}
