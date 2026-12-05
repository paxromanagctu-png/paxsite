// The card used by the sign-in, forgot-password and reset-password screens.
import Link from "next/link";

export default function AuthCard({ icon = "school", title, subtitle, children, footer }) {
  return (
    <div className="flex-grow flex flex-col items-center justify-center px-container-padding-mobile py-stack-lg relative z-10 w-full max-w-[1200px] mx-auto min-h-[80vh]">
      <div className="w-full flex justify-start md:absolute md:top-stack-md md:left-container-padding-desktop mb-stack-lg md:mb-0">
        <Link href="/" className="group flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors duration-200">
          <span className="material-symbols-outlined text-lg transition-transform duration-200 group-hover:-translate-x-1">arrow_back</span>
          <span className="font-body-sm text-body-sm">Back to main site</span>
        </Link>
      </div>
      <div className="w-full max-w-[420px] bg-surface-container-lowest rounded-[16px] shadow-[0px_4px_20px_rgba(26,43,76,0.06)] border border-outline-variant/30 relative overflow-hidden flex flex-col">
        <div className="h-1 w-full bg-secondary-container absolute top-0 left-0" />
        <div className="p-stack-lg pb-stack-md flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center mb-stack-sm text-secondary-container">
            <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              {icon}
            </span>
          </div>
          <h1 className="font-headline-md text-headline-md text-primary mb-1">{title}</h1>
          {subtitle && <p className="font-body-sm text-body-sm text-on-surface-variant">{subtitle}</p>}
        </div>
        <div className="px-stack-lg pb-stack-lg">{children}</div>
        {footer && <div className="bg-surface-container-low py-stack-sm px-stack-lg border-t border-outline-variant/30 text-center font-body-sm text-body-sm text-on-surface-variant">{footer}</div>}
      </div>
    </div>
  );
}

export const authInput =
  "w-full bg-transparent border border-outline-variant rounded-lg pl-10 pr-3 py-[12px] font-body-md text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-outline/70";
export const authButton =
  "w-full bg-primary text-on-primary font-label-md text-label-md uppercase tracking-wider rounded-lg py-[14px] hover:bg-primary-container transition-colors duration-200 shadow-sm disabled:opacity-50 flex justify-center items-center gap-2";
