// Compact card for one person (used for past executives, where there can be many).
// Also used by the admin editor's preview.
import { thumbnailUrl } from "@/lib/content/images";

export default function PersonCard({ person }) {
  return (
    <div className="bg-surface-container-lowest rounded-card shadow-low p-stack-sm flex items-center gap-4">
      <div className="w-16 h-16 rounded-full overflow-hidden bg-primary-container/20 shrink-0 flex items-center justify-center">
        {person.photoUrl ? (
          <img loading="lazy" decoding="async" src={thumbnailUrl(person.photoUrl, 160)} alt={person.name} className="w-full h-full object-cover" />
        ) : (
          <span className="material-symbols-outlined text-[32px] text-primary/30">person</span>
        )}
      </div>
      <div className="min-w-0">
        <h3 className="font-body-lg text-body-lg text-primary font-semibold">{person.name}</h3>
        <p className="font-label-md text-label-md text-secondary">{person.role}</p>
        {person.bio && <p className="font-body-sm text-body-sm text-on-surface-variant italic mt-1">{person.bio}</p>}
      </div>
    </div>
  );
}
