export const metadata = { title: "Content Management" };
import Link from "next/link";
import { getGalleryMedia } from "@/lib/cloudinary";

export default async function Page() {
  const galleryMedia = await getGalleryMedia();
  const photoCount = galleryMedia.length;
  const albumCount = new Set(galleryMedia.map((m) => m.eventName).filter(Boolean)).size;

  return (
    <>
    <div className="flex-1 ml-0 md:ml-64 h-screen overflow-y-auto bg-background p-container-padding-mobile md:p-container-padding-desktop">
      <header className="mb-stack-lg flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-headline-xl font-headline-xl text-primary mb-2 hidden md:block">
            Content Management
          </h2>
          <h2 className="text-headline-lg-mobile font-headline-lg-mobile text-primary mb-2 md:hidden">
            Content Mgmt
          </h2>
          <p className="text-body-lg font-body-lg text-on-surface-variant">
            Manage the public-facing content of the Newman Society website.
          </p>
        </div>
        <button className="bg-primary text-on-primary py-2 px-6 rounded-lg text-label-md font-label-md hover:bg-primary-fixed transition-colors whitespace-nowrap">
          Publish All Changes
        </button>
      </header>

      {/* Bento Grid for Content Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
        {/* Executive Profiles Card */}
        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-[0px_4px_20px_rgba(26,43,76,0.06)] flex flex-col justify-between h-full border border-surface-container relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <span className="material-symbols-outlined text-[64px] text-secondary">groups</span>
          </div>
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-primary-container/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">groups</span>
              </div>
              <h3 className="text-headline-sm font-headline-sm text-primary">Executive Profiles</h3>
            </div>
            <p className="text-body-md font-body-md text-on-surface-variant mb-6 relative z-10">
              Manage biographies, roles, and contact information for the current student executive council.
            </p>
          </div>
          <div className="flex items-center justify-between mt-auto border-t border-surface-variant pt-4 relative z-10">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-secondary-fixed-dim"></span>
              <span className="text-label-md font-label-md text-on-surface">12 Executives</span>
            </div>
            <button className="text-primary hover:text-secondary transition-colors flex items-center gap-1 text-label-md font-label-md group/btn">
              Edit Section
              <span className="material-symbols-outlined text-[18px] group-hover/btn:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </button>
          </div>
        </div>

        {/* History Timeline Card */}
        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-[0px_4px_20px_rgba(26,43,76,0.06)] flex flex-col justify-between h-full border border-surface-container relative overflow-hidden group lg:col-span-2">
          <div
            className="absolute inset-0 opacity-5 pointer-events-none"
            style={{
              backgroundImage:
                "url('data:image/svg+xml,%3Csvg width=\\'60\\' height=\\'60\\' viewBox=\\'0 0 60 60\\' xmlns=\\'http://www.w3.org/2000/svg\\'%3E%3Cg fill=\\'none\\' fill-rule=\\'evenodd\\'%3E%3Cg fill=\\'%23031636\\' fill-opacity=\\'1\\'%3E%3Cpath d=\\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')",
            }}
          ></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-secondary">timeline</span>
              </div>
              <h3 className="text-headline-sm font-headline-sm text-primary">History Timeline</h3>
            </div>
            <p className="text-body-md font-body-md text-on-surface-variant mb-6 max-w-md">
              Curate the rich history of the Catholic Student Society. Add milestones, historical photos, and notable achievements over the decades.
            </p>
          </div>
          <div className="flex items-center justify-between mt-auto border-t border-surface-variant pt-4 relative z-10">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-secondary-fixed-dim"></span>
              <span className="text-label-md font-label-md text-on-surface">8 Milestones</span>
            </div>
            <button className="text-primary hover:text-secondary transition-colors flex items-center gap-1 text-label-md font-label-md group/btn">
              Edit Section
              <span className="material-symbols-outlined text-[18px] group-hover/btn:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </button>
          </div>
        </div>

        {/* Gallery Photos Card */}
        <div className="bg-surface-container-lowest rounded-xl p-0 shadow-[0px_4px_20px_rgba(26,43,76,0.06)] flex flex-col h-full border border-surface-container overflow-hidden group">
          <div className="h-32 bg-surface-variant relative overflow-hidden">
            <div
              className="bg-cover bg-center w-full h-full opacity-80 group-hover:scale-105 transition-transform duration-500"
              style={{
                backgroundImage:
                  "url('https://lh3.googleusercontent.com/aida-public/AB6AXuAqhnjV61i16irnuDjiWhbmSA7D3hC14BrdjiDfJN70WUIXz-3WBIIxVLSPrm2y2PCA3tf-lPYVRxIXzSKHIe7x5uVAZ37byi2PJpG9A2Hq0CCtamrXGB5kjvCVJAO8PSaE1Jq6KnNC7OqEyTizQ8IM5MeP_f6iLHN2NEQYU-UzvVXkjwv5OODRQ92OMBYJ_0HRfurvHAb4ULboUlrz5UNDqtGVl6uz6APItTGbRZUGjIMAq227fhQ83g')",
              }}
            ></div>
            <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest to-transparent"></div>
          </div>
          <div className="p-6 flex-1 flex flex-col">
            <div className="flex items-center gap-3 mb-2 -mt-10 relative z-10">
              <div className="w-10 h-10 rounded-full bg-surface-container-lowest shadow-sm flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">photo_library</span>
              </div>
              <h3 className="text-headline-sm font-headline-sm text-primary mt-4">Gallery Photos</h3>
            </div>
            <p className="text-body-sm font-body-sm text-on-surface-variant mb-6">
              Upload and organize images from recent events, masses, and social gatherings.
            </p>
            <div className="flex items-center justify-between mt-auto border-t border-surface-variant pt-4">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-secondary-fixed-dim"></span>
                <span className="text-label-md font-label-md text-on-surface">
                  {photoCount} {photoCount === 1 ? "Photo" : "Photos"} ({albumCount} {albumCount === 1 ? "Album" : "Albums"})
                </span>
              </div>
              <Link href="/portal/admin/content/gallery" className="text-primary hover:text-secondary transition-colors flex items-center gap-1 text-label-md font-label-md group/btn">
                Edit
                <span className="material-symbols-outlined text-[18px] group-hover/btn:translate-x-1 transition-transform">
                  arrow_forward
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* Patrons List Card */}
        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-[0px_4px_20px_rgba(26,43,76,0.06)] flex flex-col justify-between h-full border border-surface-container relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <span className="material-symbols-outlined text-[64px] text-tertiary">church</span>
          </div>
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-tertiary/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-tertiary">church</span>
              </div>
              <h3 className="text-headline-sm font-headline-sm text-primary">Patrons List</h3>
            </div>
            <p className="text-body-md font-body-md text-on-surface-variant mb-6 relative z-10">
              Maintain the list of alumni and community donors who support the society's mission.
            </p>
          </div>
          <div className="flex items-center justify-between mt-auto border-t border-surface-variant pt-4 relative z-10">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-tertiary-fixed-dim"></span>
              <span className="text-label-md font-label-md text-on-surface">45 Patrons</span>
            </div>
            <button className="text-primary hover:text-secondary transition-colors flex items-center gap-1 text-label-md font-label-md group/btn">
              Edit Section
              <span className="material-symbols-outlined text-[18px] group-hover/btn:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </button>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="bg-primary-container text-on-primary-container rounded-xl p-6 shadow-[0px_10px_30px_rgba(26,43,76,0.12)] flex flex-col justify-between h-full">
          <div>
            <h3 className="text-headline-sm font-headline-sm text-on-primary mb-2">Quick Actions</h3>
            <p className="text-body-sm font-body-sm mb-6">Need to make a fast update to global site settings?</p>
          </div>
          <div className="flex flex-col gap-3">
            <button className="w-full bg-on-primary/10 hover:bg-on-primary/20 text-on-primary py-2 px-4 rounded-lg text-left text-label-md font-label-md transition-colors flex items-center justify-between">
              Update Mass Times
              <span className="material-symbols-outlined text-[18px]">schedule</span>
            </button>
            <button className="w-full bg-on-primary/10 hover:bg-on-primary/20 text-on-primary py-2 px-4 rounded-lg text-left text-label-md font-label-md transition-colors flex items-center justify-between">
              Edit Footer Links
              <span className="material-symbols-outlined text-[18px]">link</span>
            </button>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}