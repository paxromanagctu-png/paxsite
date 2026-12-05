// Password rules shared by registration, change and reset.
export const PASSWORD_MIN = 8;

/** Returns an error message, or "" when the password is acceptable. */
export function passwordProblem(password, { email = "", name = "" } = {}) {
  if (typeof password !== "string" || password.length < PASSWORD_MIN) return `Please use at least ${PASSWORD_MIN} characters.`;
  if (password.length > 128) return "Please use at most 128 characters.";
  const lower = password.toLowerCase();
  if (/^(.)\1+$/.test(password) || ["password", "12345678", "123456789", "qwertyui", "paxromana", "gctu1234"].some((w) => lower.startsWith(w)))
    return "That password is too easy to guess. Please choose another.";
  // Not built from their own name or email (ignoring dots, spaces and digits).
  const squash = (x) => String(x || "").toLowerCase().replace(/[^a-z]/g, "");
  const pw = squash(password);
  const own = [squash(email.split("@")[0]), squash(name), ...String(name || "").split(/\s+/).map(squash)].filter((x) => x.length >= 4);
  if (own.some((x) => pw.includes(x))) return "Please don't use your name or email in your password.";
  return "";
}
