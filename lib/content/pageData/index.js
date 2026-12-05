// Server-only registry of record loaders for editable pages.
import loadHomeData from "./home";
import loadAboutData from "./about";
import loadHistoryData from "./history";
import loadAnnouncementsData from "./announcements";
import loadGalleryData from "./gallery";
import loadPastExecutivesData from "./past-executives";

const loaders = { home: loadHomeData, about: loadAboutData, history: loadHistoryData, announcements: loadAnnouncementsData, gallery: loadGalleryData, "past-executives": loadPastExecutivesData };

export async function getPageData(slug) {
  const load = loaders[slug];
  return load ? load() : {};
}
