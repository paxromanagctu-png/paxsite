export const metadata = { title: "Announcements Management" };

export default function Page() {
  return (
    <>
    <div className="flex-1 ml-0 md:ml-64 h-screen overflow-y-auto bg-background p-container-padding-mobile md:p-container-padding-desktop">
        {/* Header Section */}
        <div className="flex justify-between items-end mb-stack-md">
          <div>
            <h1 className="text-headline-lg font-headline-lg text-primary mb-2">Announcements</h1>
            <p className="text-body-md font-body-md text-on-surface-variant">Manage and publish communications to the society.</p>
          </div>
          <button className="bg-primary text-on-primary hover:bg-primary-fixed-dim hover:text-primary transition-colors py-3 px-6 rounded-xl font-label-md text-label-md flex items-center justify-center gap-2 shadow-[0px_4px_12px_rgba(0,0,0,0.1)]">
            <span className="material-symbols-outlined">add</span>
            Create Announcement
          </button>
        </div>

        {/* Bento Grid Layout for Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter mb-stack-lg">
          <div className="bg-surface-container-lowest p-6 rounded-[16px] shadow-[0px_4px_20px_rgba(26,43,76,0.06)] border border-surface-container flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-primary-fixed/30 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined">campaign</span>
            </div>
            <div>
              <p className="text-label-md font-label-md text-on-surface-variant uppercase tracking-wider text-xs">Total Published</p>
              <p className="text-headline-md font-headline-md text-primary">24</p>
            </div>
          </div>
          <div className="bg-surface-container-lowest p-6 rounded-[16px] shadow-[0px_4px_20px_rgba(26,43,76,0.06)] border border-surface-container flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-secondary-container/30 flex items-center justify-center text-secondary">
              <span className="material-symbols-outlined">edit_document</span>
            </div>
            <div>
              <p className="text-label-md font-label-md text-on-surface-variant uppercase tracking-wider text-xs">Drafts Pending</p>
              <p className="text-headline-md font-headline-md text-primary">5</p>
            </div>
          </div>
          <div className="bg-surface-container-lowest p-6 rounded-[16px] shadow-[0px_4px_20px_rgba(26,43,76,0.06)] border border-surface-container flex items-center gap-4 relative overflow-hidden">
            <div className="absolute -right-4 -bottom-4 opacity-10 text-secondary">
              <span className="material-symbols-outlined text-[100px]">event</span>
            </div>
            <div className="w-12 h-12 rounded-full bg-tertiary-container/30 flex items-center justify-center text-tertiary">
              <span className="material-symbols-outlined">trending_up</span>
            </div>
            <div>
              <p className="text-label-md font-label-md text-on-surface-variant uppercase tracking-wider text-xs">This Week</p>
              <p className="text-headline-md font-headline-md text-primary">+3 New</p>
            </div>
          </div>
        </div>

        {/* Main Data Container */}
        <div className="bg-surface-container-lowest rounded-[16px] shadow-[0px_10px_30px_rgba(26,43,76,0.04)] border border-surface-container overflow-hidden">
          {/* Toolbar */}
          <div className="p-6 border-b border-surface-container flex justify-between items-center bg-surface-bright/50">
            <div className="flex gap-2">
              <button className="px-4 py-2 bg-surface-container-low rounded-full text-label-md font-label-md text-primary border border-outline-variant/50 hover:bg-surface-container transition-colors">
                All
              </button>
              <button className="px-4 py-2 rounded-full text-label-md font-label-md text-on-surface-variant hover:bg-surface-container-low transition-colors">
                Published
              </button>
              <button className="px-4 py-2 rounded-full text-label-md font-label-md text-on-surface-variant hover:bg-surface-container-low transition-colors">
                Drafts
              </button>
            </div>
            <div className="flex gap-3">
              <button className="p-2 text-on-surface-variant hover:text-primary transition-colors bg-surface-container-low rounded-full">
                <span className="material-symbols-outlined">filter_list</span>
              </button>
              <button className="p-2 text-on-surface-variant hover:text-primary transition-colors bg-surface-container-low rounded-full">
                <span className="material-symbols-outlined">sort</span>
              </button>
            </div>
          </div>

          {/* Custom Table Layout */}
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low/50 text-label-md font-label-md text-on-surface-variant uppercase tracking-wider text-xs">
                  <th className="p-4 font-semibold pl-6 rounded-tl-lg">Title</th>
                  <th className="p-4 font-semibold">Date Posted</th>
                  <th className="p-4 font-semibold">Category</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right pr-6 rounded-tr-lg">Actions</th>
                </tr>
              </thead>
              <tbody className="text-body-md font-body-md divide-y divide-surface-container">
                {/* Row 1 */}
                <tr className="hover:bg-surface-container-low/30 transition-colors group">
                  <td className="p-4 pl-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/5 flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined">event</span>
                      </div>
                      <div>
                        <p className="font-medium text-primary line-clamp-1">Annual Spring Retreat Registration Open</p>
                        <p className="text-body-sm font-body-sm text-on-surface-variant">Join us for a weekend of prayer and fellowship.</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-on-surface-variant">Oct 12, 2023</td>
                  <td className="p-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-secondary-fixed/20 text-secondary-fixed-dim text-label-md font-label-md text-xs border border-secondary-fixed/30">
                      Retreat
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-green-500"></span>
                      <span className="text-sm font-medium">Published</span>
                    </div>
                  </td>
                  <td className="p-4 pr-6 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 text-primary hover:bg-primary/10 rounded-full transition-colors" title="Edit">
                        <span className="material-symbols-outlined text-[20px]">edit</span>
                      </button>
                      <button className="p-2 text-error hover:bg-error/10 rounded-full transition-colors" title="Delete">
                        <span className="material-symbols-outlined text-[20px]">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>

                {/* Row 2 */}
                <tr className="hover:bg-surface-container-low/30 transition-colors group">
                  <td className="p-4 pl-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/5 flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined">church</span>
                      </div>
                      <div>
                        <p className="font-medium text-primary line-clamp-1">Special Mass for Feast of St. Thomas Aquinas</p>
                        <p className="text-body-sm font-body-sm text-on-surface-variant">Bishop to celebrate evening Mass this Friday.</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-on-surface-variant">Oct 10, 2023</td>
                  <td className="p-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-primary-fixed/20 text-primary-fixed-dim text-label-md font-label-md text-xs border border-primary-fixed/30">
                      Event
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-green-500"></span>
                      <span className="text-sm font-medium">Published</span>
                    </div>
                  </td>
                  <td className="p-4 pr-6 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 text-primary hover:bg-primary/10 rounded-full transition-colors" title="Edit">
                        <span className="material-symbols-outlined text-[20px]">edit</span>
                      </button>
                      <button className="p-2 text-error hover:bg-error/10 rounded-full transition-colors" title="Delete">
                        <span className="material-symbols-outlined text-[20px]">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>

                {/* Row 3 */}
                <tr className="hover:bg-surface-container-low/30 transition-colors group bg-surface-container-lowest">
                  <td className="p-4 pl-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-surface-variant/30 flex items-center justify-center text-on-surface-variant border border-dashed border-outline-variant">
                        <span className="material-symbols-outlined">draft</span>
                      </div>
                      <div>
                        <p className="font-medium text-primary line-clamp-1 italic text-on-surface-variant">New Library Hours Update</p>
                        <p className="text-body-sm font-body-sm text-on-surface-variant/60">Changes to the Catholic Student Center library...</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-on-surface-variant/60">-</td>
                  <td className="p-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-surface-variant text-on-surface-variant text-label-md font-label-md text-xs">
                      General
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2 text-on-surface-variant">
                      <span className="w-2 h-2 rounded-full bg-outline-variant"></span>
                      <span className="text-sm font-medium italic">Draft</span>
                    </div>
                  </td>
                  <td className="p-4 pr-6 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 text-primary hover:bg-primary/10 rounded-full transition-colors" title="Edit">
                        <span className="material-symbols-outlined text-[20px]">edit</span>
                      </button>
                      <button className="p-2 text-error hover:bg-error/10 rounded-full transition-colors" title="Delete">
                        <span className="material-symbols-outlined text-[20px]">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="p-4 border-t border-surface-container flex justify-between items-center bg-surface-bright/30">
            <p className="text-body-sm font-body-sm text-on-surface-variant">Showing 1 to 3 of 29 results</p>
            <div className="flex gap-1">
              <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container transition-colors disabled:opacity-50" disabled>
                <span className="material-symbols-outlined text-sm">chevron_left</span>
              </button>
              <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-primary text-on-primary">1</button>
              <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container transition-colors">2</button>
              <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container transition-colors">3</button>
              <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container transition-colors">
                <span className="material-symbols-outlined text-sm">chevron_right</span>
              </button>
            </div>
          </div>
        </div>
    </div>
    </>
  );
}