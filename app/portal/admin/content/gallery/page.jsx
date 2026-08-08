export const metadata = { title: "Manage Gallery" };

import AdminGalleryManager from "@/components/AdminGalleryManager";

export default function Page() {
  return (
    <div className="flex-1 ml-0 md:ml-64 h-screen overflow-y-auto bg-background p-container-padding-mobile md:p-container-padding-desktop">
      <header className="mb-stack-lg">
        <h2 className="text-headline-xl font-headline-xl text-primary mb-2">Manage Gallery</h2>
        <p className="text-body-lg font-body-lg text-on-surface-variant">
          Upload and organize photos and videos from events, masses, and gatherings.
        </p>
      </header>
      <AdminGalleryManager />
    </div>
  );
}