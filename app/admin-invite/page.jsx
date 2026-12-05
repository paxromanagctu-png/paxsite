import Link from "next/link";
import AuthCard from "@/components/AuthCard";
import AdminInviteForm from "@/components/AdminInviteForm";
import { inviteForToken } from "@/lib/adminInvites";

export const metadata = { title: "Join the Admin Team", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }) {
  const { token } = await searchParams;
  const found = await inviteForToken(token);
  const alreadyAdmin = found?.existing?.role === "ADMIN";

  return (
    <AuthCard
      icon="admin_panel_settings"
      title="Join the admin team"
      subtitle={found ? `${found.invite.invitedBy?.name || "An admin"} invited ${found.invite.email}` : undefined}
    >
      {found && !alreadyAdmin ? (
        <AdminInviteForm token={token} name={found.invite.name} hasAccount={Boolean(found.existing)} />
      ) : (
        <div className="text-center space-y-4">
          <p className="p-4 rounded-lg bg-error-container text-on-error-container font-body-sm text-body-sm">
            {alreadyAdmin
              ? "This account is already an admin."
              : "This invitation has expired, was cancelled, or was already used. Ask an admin to send a new one."}
          </p>
          <Link href="/login" className="text-primary font-semibold underline underline-offset-4">
            Go to sign in
          </Link>
        </div>
      )}
    </AuthCard>
  );
}
