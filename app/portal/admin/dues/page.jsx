export const metadata = { title: "Dues Management" };

export default function Page() {
  return (
    <>
    <div className="flex-1 ml-0 md:ml-64 h-screen overflow-y-auto bg-background p-container-padding-mobile md:p-container-padding-desktop">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-stack-md">
          <div>
            <h2 className="text-headline-lg font-headline-lg text-primary mb-2 hidden md:block">Dues Management</h2>
            <h2 className="text-headline-lg-mobile font-headline-lg-mobile text-primary mb-2 md:hidden">Dues Mgmt</h2>
            <p className="text-body-md font-body-md text-on-surface-variant">Track and manage student society contributions for the academic year.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 border border-primary text-primary rounded-xl font-label-md text-label-md hover:bg-primary/5 transition-colors">
              <span className="material-symbols-outlined text-[20px]">check_circle</span>
              Mark as Paid
            </button>
            <button className="flex items-center gap-2 px-5 py-2 bg-primary text-on-primary rounded-xl font-label-md text-label-md hover:bg-primary-fixed transition-colors shadow-[0px_4px_20px_rgba(26,43,76,0.12)]">
              <span className="material-symbols-outlined text-[20px]">download</span>
              Generate Dues Report
            </button>
          </div>
        </div>

        {/* Filters & Controls (Bento Style) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter mb-stack-lg">
          {/* Search & Filter Card */}
          <div className="md:col-span-8 bg-surface-container-lowest rounded-[16px] p-6 shadow-[0px_4px_20px_rgba(26,43,76,0.06)] border border-surface-variant">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-label-md font-label-md text-on-surface-variant mb-2 uppercase tracking-wider">Search Student</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
                  <input
                    className="w-full bg-surface-container border-b-2 border-primary/20 focus:border-primary px-10 py-3 text-body-md font-body-md rounded-t-lg transition-colors focus:outline-none"
                    placeholder="Name or ID Number..."
                    type="text"
                  />
                </div>
              </div>
              <div className="sm:w-48">
                <label className="block text-label-md font-label-md text-on-surface-variant mb-2 uppercase tracking-wider">Level / Year</label>
                <select className="w-full bg-surface-container border-b-2 border-primary/20 focus:border-primary px-4 py-3 text-body-md font-body-md rounded-t-lg transition-colors focus:outline-none appearance-none">
                  <option>All Levels</option>
                  <option>Level 100</option>
                  <option>Level 200</option>
                  <option>Level 300</option>
                  <option>Level 400</option>
                </select>
              </div>
            </div>
          </div>

          {/* Status Summary Card */}
          <div className="md:col-span-4 bg-primary text-on-primary rounded-[16px] p-6 shadow-[0px_10px_30px_rgba(26,43,76,0.12)] relative overflow-hidden flex flex-col justify-between">
            <div className="absolute -right-4 -top-4 opacity-10">
              <span className="material-symbols-outlined text-[120px]">account_balance_wallet</span>
            </div>
            <div>
              <h3 className="text-label-md font-label-md text-secondary-fixed mb-1 uppercase tracking-wider">Total Collection</h3>
              <div className="text-headline-lg font-headline-lg">GHS 12,450</div>
            </div>
            <div className="mt-4 flex justify-between items-end border-t border-primary-container pt-4">
              <div>
                <div className="text-body-sm font-body-sm text-primary-fixed-dim">Target</div>
                <div className="text-body-md font-body-md font-semibold">GHS 25,000</div>
              </div>
              <div className="text-right">
                <div className="text-body-sm font-body-sm text-secondary-fixed">Progress</div>
                <div className="text-body-md font-body-md font-semibold">49.8%</div>
              </div>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-surface-container-lowest rounded-[16px] shadow-[0px_4px_20px_rgba(26,43,76,0.06)] border border-surface-variant overflow-hidden">
          {/* Table Header Actions */}
          <div className="p-4 border-b border-surface-variant flex justify-between items-center bg-surface-container-low/50">
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input className="form-checkbox text-primary rounded border-outline-variant focus:ring-primary w-5 h-5" type="checkbox" />
                <span className="text-label-md font-label-md text-on-surface-variant">Select All</span>
              </label>
            </div>
            <div className="flex gap-2">
              <button className="px-3 py-1.5 rounded-full text-label-md font-label-md bg-secondary-fixed/20 text-on-secondary-fixed-variant hover:bg-secondary-fixed/30 transition-colors">
                Fully Paid
              </button>
              <button className="px-3 py-1.5 rounded-full text-label-md font-label-md bg-surface-variant text-on-surface-variant hover:bg-surface-variant/80 transition-colors">
                Partial
              </button>
              <button className="px-3 py-1.5 rounded-full text-label-md font-label-md bg-error-container text-on-error-container hover:bg-error-container/80 transition-colors">
                Unpaid
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low text-on-surface-variant text-label-md font-label-md uppercase tracking-wider border-b border-surface-variant">
                  <th className="p-4 w-12"></th>
                  <th className="p-4">Student Details</th>
                  <th className="p-4 hidden sm:table-cell">Student ID</th>
                  <th className="p-4">Amount Paid</th>
                  <th className="p-4 hidden md:table-cell">Balance</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-variant">
                {/* Row 1 */}
                <tr className="hover:bg-surface-container-low/30 transition-colors group">
                  <td className="p-4">
                    <input className="form-checkbox text-primary rounded border-outline-variant focus:ring-primary w-5 h-5" type="checkbox" />
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center font-bold text-body-md shrink-0">EA</div>
                      <div>
                        <div className="text-body-md font-body-md font-semibold text-primary">Emmanuel Appiah</div>
                        <div className="text-body-sm font-body-sm text-on-surface-variant">Level 300 • BSc. IT</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 hidden sm:table-cell text-body-md font-body-md text-on-surface-variant">GCTU-102938</td>
                  <td className="p-4">
                    <div className="text-body-md font-body-md font-semibold text-primary">GHS 100.00</div>
                  </td>
                  <td className="p-4 hidden md:table-cell text-body-md font-body-md text-on-surface-variant">GHS 0.00</td>
                  <td className="p-4 text-center">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-bold bg-[#E8F5E9] text-[#2E7D32]">
                      <span className="material-symbols-outlined text-[14px]">check_circle</span>
                      Fully Paid
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button className="text-on-surface-variant hover:text-primary transition-colors opacity-0 group-hover:opacity-100 p-2">
                      <span className="material-symbols-outlined">more_vert</span>
                    </button>
                  </td>
                </tr>

                {/* Row 2 */}
                <tr className="hover:bg-surface-container-low/30 transition-colors group">
                  <td className="p-4">
                    <input className="form-checkbox text-primary rounded border-outline-variant focus:ring-primary w-5 h-5" type="checkbox" />
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-bold text-body-md shrink-0">SM</div>
                      <div>
                        <div className="text-body-md font-body-md font-semibold text-primary">Sarah Mensah</div>
                        <div className="text-body-sm font-body-sm text-on-surface-variant">Level 200 • BBA</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 hidden sm:table-cell text-body-md font-body-md text-on-surface-variant">GCTU-293847</td>
                  <td className="p-4">
                    <div className="text-body-md font-body-md font-semibold text-primary">GHS 50.00</div>
                  </td>
                  <td className="p-4 hidden md:table-cell text-body-md font-body-md text-on-surface-variant">GHS 50.00</td>
                  <td className="p-4 text-center">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-bold bg-secondary-fixed/30 text-on-secondary-fixed-variant">
                      <span className="material-symbols-outlined text-[14px]">timelapse</span>
                      Partial
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button className="text-on-surface-variant hover:text-primary transition-colors opacity-0 group-hover:opacity-100 p-2">
                      <span className="material-symbols-outlined">more_vert</span>
                    </button>
                  </td>
                </tr>

                {/* Row 3 */}
                <tr className="hover:bg-surface-container-low/30 transition-colors group">
                  <td className="p-4">
                    <input className="form-checkbox text-primary rounded border-outline-variant focus:ring-primary w-5 h-5" type="checkbox" />
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-surface-variant text-on-surface-variant flex items-center justify-center font-bold text-body-md shrink-0">KB</div>
                      <div>
                        <div className="text-body-md font-body-md font-semibold text-primary">Kwame Boakye</div>
                        <div className="text-body-sm font-body-sm text-on-surface-variant">Level 400 • BSc. CS</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 hidden sm:table-cell text-body-md font-body-md text-on-surface-variant">GCTU-984736</td>
                  <td className="p-4">
                    <div className="text-body-md font-body-md font-semibold text-primary">GHS 0.00</div>
                  </td>
                  <td className="p-4 hidden md:table-cell text-body-md font-body-md text-on-surface-variant">GHS 100.00</td>
                  <td className="p-4 text-center">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-bold bg-error-container text-on-error-container">
                      <span className="material-symbols-outlined text-[14px]">cancel</span>
                      Unpaid
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button className="text-on-surface-variant hover:text-primary transition-colors opacity-0 group-hover:opacity-100 p-2">
                      <span className="material-symbols-outlined">more_vert</span>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="p-4 border-t border-surface-variant flex items-center justify-between bg-surface-container-low/30">
            <span className="text-body-sm font-body-sm text-on-surface-variant">Showing 1 to 3 of 150 entries</span>
            <div className="flex gap-1">
              <button className="w-8 h-8 flex items-center justify-center rounded-md border border-surface-variant text-on-surface-variant hover:bg-surface-variant transition-colors" disabled>
                <span className="material-symbols-outlined text-sm">chevron_left</span>
              </button>
              <button className="w-8 h-8 flex items-center justify-center rounded-md bg-primary text-on-primary font-bold text-sm">1</button>
              <button className="w-8 h-8 flex items-center justify-center rounded-md border border-surface-variant text-on-surface-variant hover:bg-surface-variant transition-colors text-sm">2</button>
              <button className="w-8 h-8 flex items-center justify-center rounded-md border border-surface-variant text-on-surface-variant hover:bg-surface-variant transition-colors text-sm">3</button>
              <button className="w-8 h-8 flex items-center justify-center rounded-md border border-surface-variant text-on-surface-variant hover:bg-surface-variant transition-colors">
                <span className="material-symbols-outlined text-sm">chevron_right</span>
              </button>
            </div>
          </div>
        </div>
    </div>
    </>
  );
}