import AdminSidebar from "@/components/AdminSidebar";

export default function AdminPortalLayout({ children }) {
  return (
    <div className="antialiased min-h-screen flex">
      <AdminSidebar />
      {children}
    </div>
  );
}
