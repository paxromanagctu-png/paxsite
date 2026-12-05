// Pure logic only, no env vars or network calls — safe to import into
// client components (unlike lib/arkesel.js, which talks to the Arkesel API).
export function estimateSmsSegments(message) {
  const isGsm7 = /^[\x00-\x7F]*$/.test(message);
  const singleLimit = isGsm7 ? 160 : 70;
  const multiLimit = isGsm7 ? 153 : 67;
  if (message.length <= singleLimit) return 1;
  return Math.ceil(message.length / multiLimit);
}
