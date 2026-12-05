import Link from "next/link";
import AuthCard from "@/components/AuthCard";
import ResetPasswordForm from "@/components/ResetPasswordForm";
import { userForResetToken } from "@/lib/passwordReset";

export const metadata = { title: "Choose a New Password", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }) {
  const { token } = await searchParams;
  const user = await userForResetToken(token);
  return (
    <AuthCard icon="key" title="Choose a new password" subtitle={user ? `For ${user.email}` : undefined}>
      {user ? (
        <ResetPasswordForm token={token} />
      ) : (
        <div className="text-center space-y-4">
          <p className="p-4 rounded-lg bg-error-container text-on-error-container font-body-sm text-body-sm">This reset link has expired or was already used.</p>
          <Link href="/forgot-password" className="text-primary font-semibold underline underline-offset-4">
            Get a new link
          </Link>
        </div>
      )}
    </AuthCard>
  );
}
