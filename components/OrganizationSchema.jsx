export default function OrganizationSchema({ baseUrl }) {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${baseUrl}/#organization`,
        name: "Pax Romana GCTU",
        alternateName: "Pax Romana Catholic Students' Community, GCTU, IMCS Pax Romana GCTU",
        url: baseUrl,
        logo: `${baseUrl}/icons/apple-touch-icon.png`,
        description:
          "The Catholic students' community at Ghana Communication Technology University — united in faith, academic excellence, and purposeful fellowship.",
        sameAs: [
          // add your real social profile URLs here, e.g.:
          // "https://www.facebook.com/paxromanagctu",
          // "https://www.instagram.com/paxromanagctu",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: baseUrl,
        name: "Pax Romana GCTU",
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