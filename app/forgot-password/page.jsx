import Link from "next/link";

export const metadata = { title: "Forgot Password" };

export default function Page() {
  return (
    <div className="flex-grow flex flex-col items-center justify-center px-container-padding-mobile py-stack-lg w-full max-w-[1200px] mx-auto min-h-[70vh]">
      <div className="w-full max-w-[420px] bg-surface-container-lowest rounded-[16px] shadow-[0px_4px_20px_rgba(26,43,76,0.06)] border border-outline-variant/30 p-stack-lg text-center">
        <h1 className="font-headline-md text-headline-md text-primary mb-2">Reset Password</h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant mb-stack-md">
          This page is stubbed out and ready to build — enter your email/student ID to receive
          a reset link.
        </p>
        <Link
          href="/login"
          className="text-primary font-label-md text-label-md uppercase tracking-wider hover:text-secondary transition-colors"
        >
          Back to login
        </Link>
      </div>
    </div>
  );
}
