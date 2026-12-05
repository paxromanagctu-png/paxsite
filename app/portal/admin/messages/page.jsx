import prisma from "@/lib/prisma";
import MessagesInbox from "@/components/MessagesInbox";

export const metadata = { title: "Messages" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 500 });
  const initial = messages.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() }));

  return (
    <div className="flex-1 ml-0 md:ml-64 h-screen overflow-y-auto bg-background p-container-padding-mobile md:p-container-padding-desktop">
      <header className="mb-stack-lg">
        <h2 className="text-headline-lg-mobile md:text-headline-xl font-headline-lg-mobile md:font-headline-xl text-primary mb-2">Messages</h2>
        <p className="text-body-lg font-body-lg text-on-surface-variant max-w-2xl">
          Messages people send from the Contact page. Each one is also emailed to the society inbox, so you can reply from your email.
        </p>
      </header>
      <MessagesInbox initial={initial} />
    </div>
  );
}
