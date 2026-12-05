// Categories for money recorded by hand on the Finance page. Safe to import from
// client components: plain data. Keys are stored in FinanceEntry.category.
export const INCOME_CATEGORIES = {
  OFFERING: "Offering",
  FUNDRAISING: "Fundraising & events",
  SUPPORT: "Support from the parish or chaplaincy",
  OTHER: "Other income",
};

export const EXPENSE_CATEGORIES = {
  EVENTS: "Events & programmes",
  LITURGY: "Mass & liturgy",
  WELFARE: "Welfare & charity",
  TRANSPORT: "Transport",
  PUBLICITY: "Printing & publicity",
  SUPPLIES: "Admin & supplies",
  OTHER: "Other spending",
};

export const categoryLabel = (kind, key) => (kind === "EXPENSE" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES)[key] || key;

// The income sources shown on the Finance page, in a fixed order (the chart's colours follow it).
export const SOURCES = {
  dues: { label: "Dues", color: "#257de0" },
  donations: { label: "Donations & gifts", color: "#f47230" },
  offerings: { label: "Offerings", color: "#00b894" },
  other: { label: "Other income", color: "#f2a600" },
};
