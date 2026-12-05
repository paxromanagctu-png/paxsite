import { redirect } from "next/navigation";

// Patrons are now managed with past executives and key people under People.
export default function Page() {
  redirect("/portal/admin/content/people");
}
