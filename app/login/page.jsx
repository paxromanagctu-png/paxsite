import LoginForm from "@/components/LoginForm";
import { getPageContent } from "@/lib/content/getPageContent";

export const metadata = { title: "Log In", robots: { index: false } };

export default async function Page({ searchParams }) {
  const { ended, again } = await searchParams;
  const endedMessage = ended
    ? (await getPageContent("member-messages"))["member-messages.portal.closed"]
    : again
      ? "Your password or access was changed, so please sign in again."
      : "";
  return <LoginForm endedMessage={endedMessage} />;
}
