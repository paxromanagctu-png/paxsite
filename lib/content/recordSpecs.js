// Field rules for structured content, shared by the admin editors (client)
// and their APIs (server) so both enforce the same limits.

export const EXECUTIVE_FIELDS = {
  name: { label: "Name", max: 80, required: true },
  position: { label: "Position", max: 60, required: true },
  quote: { label: "Quote", max: 280 },
  photoUrl: { label: "Photo", photo: true },
};

export const HISTORY_FIELDS = {
  year: { label: "Year", max: 20, required: true },
  title: { label: "Title", max: 120, required: true },
  body: { label: "Story", max: 2000, required: true },
  submittedBy: { label: "Shared by", max: 80 },
  photoUrl: { label: "Photo", photo: true },
};

export const PERSON_FIELDS = {
  name: { label: "Name", max: 80, required: true },
  role: { label: "Role", max: 60, required: true },
  term: { label: "Term", max: 20 },
  bio: { label: "Short line", max: 280 },
  photoUrl: { label: "Photo", photo: true },
};

/** The groups of People, in the order the editor shows them. */
export const PERSON_GROUPS = {
  PATRON: {
    label: "Patrons",
    one: "patron",
    icon: "workspace_premium",
    where: "the About Us page",
    rolePlaceholder: "e.g. Patron, Chaplain",
  },
  PAST_EXECUTIVE: {
    label: "Past Executives",
    one: "past executive",
    icon: "history_edu",
    where: "the Past Executives page",
    rolePlaceholder: "e.g. President",
    termRequired: true,
  },
  KEY_PERSON: {
    label: "Key People",
    one: "person",
    icon: "diversity_3",
    where: "the About Us page",
    rolePlaceholder: "e.g. Founder, Faculty Advisor",
  },
};

/** Past-executive terms, newest first ("2023/2024" sorts after "2022/2023"). */
export function compareTerms(a, b) {
  return String(b || "").localeCompare(String(a || ""), undefined, { numeric: true });
}

export const PATRON_FIELDS = {
  displayName: { label: "Name", max: 80, required: true },
};

export const PATRON_TIERS = ["BRONZE", "SILVER", "GOLD"];

/** Field definitions for the editor inputs (FieldInput / ImageField), from a spec. */
export function editorFields(spec, original = {}, { isNew = false, multiline = [] } = {}) {
  return Object.fromEntries(
    Object.entries(spec).map(([name, rule]) => [
      name,
      {
        key: name,
        label: rule.label,
        type: rule.photo ? "image" : multiline.includes(name) ? "textarea" : "text",
        maxLength: rule.max,
        optional: !rule.required,
        default: original[name] || "",
        noReset: isNew,
      },
    ])
  );
}

/** Same checks as the server, for instant feedback. Returns { field: message }. */
export function validateRecord(spec, values) {
  const errors = {};
  for (const [name, rule] of Object.entries(spec)) {
    if (rule.photo) continue;
    const v = (values[name] || "").trim();
    if (rule.required && !v) errors[name] = `${rule.label} is required.`;
    else if (rule.max && v.length > rule.max) errors[name] = `Keep it to ${rule.max} characters (currently ${v.length}).`;
  }
  return errors;
}
