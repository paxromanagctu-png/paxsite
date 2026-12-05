// Registry of page views used by both live pages and the admin preview.
// Each page has a "main" view; some have extra screens (e.g. history's share form)
// that their definition lists under `views` and that groups target with `view`.
import HomeView from "./HomeView";
import AboutView from "./AboutView";
import HistoryView from "./HistoryView";
import HistoryShareView from "./HistoryShareView";
import AnnouncementsView from "./AnnouncementsView";
import AnnouncementsEmailView from "./AnnouncementsEmailView";
import GalleryView from "./GalleryView";
import LibraryView from "./LibraryView";
import SupportUsView from "./SupportUsView";
import ContactView from "./ContactView";
import FooterNavbarView from "./FooterNavbarView";
import PastExecutivesView from "./PastExecutivesView";
import MemberReminderView from "./MemberReminderView";
import MemberGoodbyeView from "./MemberGoodbyeView";
import MemberPortalView from "./MemberPortalView";
import ReceiptView from "./ReceiptView";
import PrivacyView from "./PrivacyView";
import NotFoundView from "./NotFoundView";
import ErrorView from "./ErrorView";
import EmailsView from "./EmailsView";

const views = {
  home: { main: HomeView },
  about: { main: AboutView },
  history: { main: HistoryView, share: HistoryShareView },
  announcements: { main: AnnouncementsView, email: AnnouncementsEmailView },
  gallery: { main: GalleryView },
  library: { main: LibraryView },
  "support-us": { main: SupportUsView },
  contact: { main: ContactView },
  "footer-navbar": { main: FooterNavbarView },
  "past-executives": { main: PastExecutivesView },
  privacy: { main: PrivacyView },
  "system-pages": { main: NotFoundView, error: ErrorView },
  emails: { main: EmailsView },
  "member-messages": { main: MemberReminderView, goodbye: MemberGoodbyeView, portal: MemberPortalView, receipt: ReceiptView },
};

export function getView(slug, view = "main") {
  return views[slug]?.[view] || null;
}
