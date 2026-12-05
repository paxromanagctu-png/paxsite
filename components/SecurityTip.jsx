// The security box beside a student's profile. Text is editable under
// Content Management → Member Messages → Portal notices.
const daysAgo = (d) => Math.floor((Date.now() - new Date(d).getTime()) / 86400000);

function passwordAge(changedAt) {
  if (!changedAt) return "You haven't changed your password since you joined.";
  const days = daysAgo(changedAt);
  if (days < 1) return "You changed your password today.";
  if (days < 60) return `You changed your password ${days} day${days === 1 ? "" : "s"} ago.`;
  return `You last changed your password ${Math.round(days / 30)} months ago — it may be time for a new one.`;
}

export default function SecurityTip({ heading, body, passwordChangedAt, showAge = true }) {
  return (
    <aside className="relative bg-primary overflow-hidden rounded-xl p-8 soft-shadow">
      <div className="absolute -right-10 -bottom-10 opacity-10" aria-hidden="true">
        <span className="material-symbols-outlined text-on-primary" style={{ fontSize: "160px" }}>
          shield_person
        </span>
      </div>
      <div className="relative z-10">
        <div className="w-12 h-12 bg-secondary/20 rounded-full flex items-center justify-center mb-4 border border-secondary/30">
          <span className="material-symbols-outlined text-secondary-container">verified_user</span>
        </div>
        <h3 className="font-headline-md text-headline-md text-surface-container-lowest mb-3">{heading}</h3>
        <p className="font-body-sm text-body-sm text-surface-container-lowest/80 leading-relaxed whitespace-pre-line">{body}</p>
        {showAge && <p className="mt-4 pt-4 border-t border-surface-container-lowest/20 font-body-sm text-body-sm text-surface-container-lowest">{passwordAge(passwordChangedAt)}</p>}
      </div>
    </aside>
  );
}
