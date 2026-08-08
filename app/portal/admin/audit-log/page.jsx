export const metadata = { title: "Audit Logs" };

export default function Page() {
  return (
    <>
    <div className="flex-1 ml-0 md:ml-64 h-screen overflow-y-auto bg-background p-container-padding-mobile md:p-container-padding-desktop space-y-stack-lg">
        {/* Page Header & Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h2 className="text-headline-lg font-headline-lg text-primary mb-2">Audit Logs</h2>
            <p className="text-body-md font-body-md text-on-surface-variant max-w-2xl">
              A chronological record of administrative actions, maintaining transparency and accountability within the society portal.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {/* Date Range Filter */}
            <div className="flex items-center bg-surface-container rounded-lg p-1 border border-surface-dim">
              <span className="material-symbols-outlined text-on-surface-variant pl-2">calendar_today</span>
              <select className="bg-transparent border-none text-body-sm font-label-md text-primary focus:ring-0 cursor-pointer py-1.5">
                <option>Last 7 Days</option>
                <option>Last 30 Days</option>
                <option>This Semester</option>
                <option>All Time</option>
              </select>
            </div>
            {/* User Filter */}
            <div className="flex items-center bg-surface-container rounded-lg p-1 border border-surface-dim">
              <span className="material-symbols-outlined text-on-surface-variant pl-2">person</span>
              <select className="bg-transparent border-none text-body-sm font-label-md text-primary focus:ring-0 cursor-pointer py-1.5">
                <option>All Admins</option>
                <option>Father Thomas</option>
                <option>Sarah Jenkins (Pres)</option>
                <option>Michael Chang (VP)</option>
              </select>
            </div>
            <button className="flex items-center gap-2 bg-surface text-primary border border-primary/20 px-4 py-2 rounded-lg text-label-md font-label-md hover:bg-surface-variant transition-colors shadow-[0px_4px_20px_rgba(26,43,76,0.06)]">
              <span className="material-symbols-outlined text-[18px]">download</span>
              Export
            </button>
          </div>
        </div>

        {/* Bento Grid / Cards Layout for Logs */}
        <div className="bg-surface rounded-2xl shadow-[0px_4px_20px_rgba(26,43,76,0.06)] overflow-hidden border border-surface-dim">
          {/* Table Header (Hidden on Mobile, stylized as list) */}
          <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 bg-surface-container-low border-b border-surface-dim text-label-md font-label-md text-on-surface-variant">
            <div className="col-span-3">Timestamp</div>
            <div className="col-span-3">Admin User</div>
            <div className="col-span-3">Action</div>
            <div className="col-span-3">Details</div>
          </div>

          {/* Log Entries */}
          <div className="divide-y divide-surface-dim">
            {/* Entry 1 */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-5 hover:bg-surface-container-lowest transition-colors items-center">
              <div className="col-span-1 md:col-span-3 flex flex-col">
                <span className="text-body-sm font-label-md text-primary">Oct 24, 2023</span>
                <span className="text-body-sm text-on-surface-variant">14:32:05 EST</span>
              </div>
              <div className="col-span-1 md:col-span-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center text-label-md">
                  SJ
                </div>
                <span className="text-body-md font-label-md text-primary">Sarah Jenkins</span>
              </div>
              <div className="col-span-1 md:col-span-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-fixed/20 text-on-secondary-fixed-variant text-label-md font-label-md">
                  <span className="material-symbols-outlined text-[14px]">check_circle</span>
                  Approved Payment
                </span>
              </div>
              <div className="col-span-1 md:col-span-3 text-body-sm text-on-surface-variant">
                Approved Fall Retreat dues ($45.00) for user ID: #8832 (M. Davis).
              </div>
            </div>

            {/* Entry 2 */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-5 hover:bg-surface-container-lowest transition-colors items-center bg-surface-container-low/30">
              <div className="col-span-1 md:col-span-3 flex flex-col">
                <span className="text-body-sm font-label-md text-primary">Oct 24, 2023</span>
                <span className="text-body-sm text-on-surface-variant">11:15:22 EST</span>
              </div>
              <div className="col-span-1 md:col-span-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center text-label-md">
                  MC
                </div>
                <span className="text-body-md font-label-md text-primary">Michael Chang</span>
              </div>
              <div className="col-span-1 md:col-span-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container/10 text-primary text-label-md font-label-md">
                  <span className="material-symbols-outlined text-[14px]">campaign</span>
                  Published Announcement
                </span>
              </div>
              <div className="col-span-1 md:col-span-3 text-body-sm text-on-surface-variant">
                Created global announcement: "Sunday Mass Time Change - Daylight Savings".
              </div>
            </div>

            {/* Entry 3 */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-5 hover:bg-surface-container-lowest transition-colors items-center">
              <div className="col-span-1 md:col-span-3 flex flex-col">
                <span className="text-body-sm font-label-md text-primary">Oct 23, 2023</span>
                <span className="text-body-sm text-on-surface-variant">09:45:10 EST</span>
              </div>
              <div className="col-span-1 md:col-span-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-surface-variant text-on-surface-variant flex items-center justify-center text-label-md">
                  FT
                </div>
                <span className="text-body-md font-label-md text-primary">Father Thomas</span>
              </div>
              <div className="col-span-1 md:col-span-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-tertiary-fixed/40 text-on-tertiary-fixed-variant text-label-md font-label-md">
                  <span className="material-symbols-outlined text-[14px]">edit_document</span>
                  Updated Content
                </span>
              </div>
              <div className="col-span-1 md:col-span-3 text-body-sm text-on-surface-variant">
                Modified the "About Us / History" page text to include recent alumni achievements.
              </div>
            </div>

            {/* Entry 4 (Error/Warning Example) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-5 hover:bg-surface-container-lowest transition-colors items-center">
              <div className="col-span-1 md:col-span-3 flex flex-col">
                <span className="text-body-sm font-label-md text-primary">Oct 22, 2023</span>
                <span className="text-body-sm text-error">23:10:01 EST</span>
              </div>
              <div className="col-span-1 md:col-span-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-surface-variant text-on-surface-variant flex items-center justify-center text-label-md">
                  SYS
                </div>
                <span className="text-body-md font-label-md text-on-surface-variant italic">System Auto</span>
              </div>
              <div className="col-span-1 md:col-span-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-error-container text-on-error-container text-label-md font-label-md">
                  <span className="material-symbols-outlined text-[14px]">warning</span>
                  Failed Login Attempt
                </span>
              </div>
              <div className="col-span-1 md:col-span-3 text-body-sm text-on-surface-variant">
                Multiple failed admin login attempts from IP 192.168.1.105. Account locked for 15 mins.
              </div>
            </div>
          </div>

          {/* Pagination Footer */}
          <div className="px-6 py-4 border-t border-surface-dim bg-surface flex items-center justify-between">
            <span className="text-body-sm text-on-surface-variant">Showing 1 to 4 of 128 entries</span>
            <div className="flex items-center gap-2">
              <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-surface-dim text-on-surface-variant hover:bg-surface-container disabled:opacity-50" disabled>
                <span className="material-symbols-outlined text-[18px]">chevron_left</span>
              </button>
              <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-primary text-on-primary text-label-md">1</button>
              <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-surface-dim text-primary hover:bg-surface-container text-label-md">2</button>
              <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-surface-dim text-primary hover:bg-surface-container text-label-md">3</button>
              <span className="text-on-surface-variant px-1">...</span>
              <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-surface-dim text-on-surface-variant hover:bg-surface-container">
                <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Stats Bento (Bottom) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-surface p-6 rounded-2xl shadow-[0px_4px_20px_rgba(26,43,76,0.06)] border border-surface-dim flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-secondary-fixed/20 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-secondary text-[24px]">payments</span>
            </div>
            <div>
              <p className="text-label-md text-on-surface-variant uppercase tracking-wider mb-1">Dues Actions</p>
              <p className="text-headline-lg font-headline-lg text-primary">42</p>
              <p className="text-body-sm text-on-surface-variant mt-1">in the last 7 days</p>
            </div>
          </div>
          <div className="bg-surface p-6 rounded-2xl shadow-[0px_4px_20px_rgba(26,43,76,0.06)] border border-surface-dim flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-primary-container/10 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-primary text-[24px]">group_add</span>
            </div>
            <div>
              <p className="text-label-md text-on-surface-variant uppercase tracking-wider mb-1">Member Approvals</p>
              <p className="text-headline-lg font-headline-lg text-primary">18</p>
              <p className="text-body-sm text-on-surface-variant mt-1">in the last 7 days</p>
            </div>
          </div>
          <div className="bg-surface p-6 rounded-2xl shadow-[0px_4px_20px_rgba(26,43,76,0.06)] border border-surface-dim flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-error-container/50 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-on-error-container text-[24px]">security</span>
            </div>
            <div>
              <p className="text-label-md text-on-surface-variant uppercase tracking-wider mb-1">Security Events</p>
              <p className="text-headline-lg font-headline-lg text-primary">3</p>
              <p className="text-body-sm text-on-surface-variant mt-1">requires review</p>
            </div>
          </div>
        </div>
    </div>
    </>
  );
}