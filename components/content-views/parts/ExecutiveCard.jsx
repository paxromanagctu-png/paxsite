// One executive as shown on the About page. Also used by the admin editor's preview.
import { sizedUrl, sizedSrcSet } from "@/lib/content/images";

export default function ExecutiveCard({ exec }) {
  return (
    <div className="bg-surface-container-lowest rounded-card shadow-low overflow-hidden group">
      <div className="h-64 bg-surface-variant relative overflow-hidden">
        {exec.photoUrl ? (
          <img loading="lazy" decoding="async" alt={exec.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" src={sizedUrl(exec.photoUrl, 800)} srcSet={sizedSrcSet(exec.photoUrl, [400, 800])} sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-primary-container/20">
            <span className="material-symbols-outlined text-[64px] text-primary/30">person</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent"></div>
        <div className="absolute bottom-0 left-0 p-stack-sm w-full">
          <h3 className="font-headline-sm text-headline-sm text-on-primary">{exec.name}</h3>
          <p className="font-label-md text-label-md text-secondary-fixed">{exec.position}</p>
        </div>
      </div>
      {exec.quote && (
        <div className="p-stack-sm bg-surface-container-lowest">
          <p className="font-body-sm text-body-sm text-on-surface-variant italic border-l-2 border-secondary pl-4">{exec.quote}</p>
        </div>
      )}
    </div>
  );
}
