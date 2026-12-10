// Tells Google who runs the site (name, logo, contact, social pages), for the
// knowledge panel and the site name shown above search results.
import { getPageContent } from "@/lib/content/getPageContent";

export default async function OrganizationSchema({ baseUrl }) {
  let contact = {};
  try {
    contact = await getPageContent("contact");
  } catch {}
  const sameAs = ["contact.connect.instagram", "contact.connect.facebook"]
    .map((k) => contact[k]?.trim())
    .filter((u) => u && /^https?:\/\//.test(u));
  const email = contact["contact.connect.email"]?.trim();
  const phone = contact["contact.connect.phone"]?.trim();

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${baseUrl}/#organization`,
        name: "Pax Romana GCTU",
        alternateName: ["Pax Romana Catholic Students' Community, GCTU", "IMCS Pax Romana GCTU", "Pax GCTU"],
        url: baseUrl,
        logo: `${baseUrl}/icons/android-chrome-512x512.png`,
        description:
          "The Catholic students' community at Ghana Communication Technology University — united in faith, academic excellence, and purposeful fellowship.",
        ...(email && { email }),
        ...(phone && { telephone: phone }),
        address: { "@type": "PostalAddress", addressLocality: "Accra", addressCountry: "GH" },
        parentOrganization: { "@type": "CollegeOrUniversity", name: "Ghana Communication Technology University" },
        ...(sameAs.length && { sameAs }),
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: baseUrl,
        name: "Pax Romana GCTU",
        alternateName: "Pax GCTU",
        publisher: { "@id": `${baseUrl}/#organization` },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
