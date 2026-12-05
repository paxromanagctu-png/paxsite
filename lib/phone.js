// Ghana numbers: 0XXXXXXXXX or +233XXXXXXXXX (spaces and dashes allowed). Returns +233… or null.
export function normalisePhone(raw) {
  const digits = String(raw || "").replace(/[\s\-()]/g, "");
  if (/^0\d{9}$/.test(digits)) return `+233${digits.slice(1)}`;
  if (/^\+?233\d{9}$/.test(digits)) return `+${digits.replace(/^\+/, "")}`;
  return null;
}
