export default function JsonLd() {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
    "https://riga-dance-troupe-and-academy.vercel.app";

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["DanceGroup", "EducationalOrganization", "SportsActivityLocation"],
        "@id": `${baseUrl}/#organization`,
        name: "RIGA Dance Troupe and Academy",
        alternateName: ["RIGA", "RIGA Dance", "RIGA Dance Troupe", "RIGA Dance Academy"],
        url: baseUrl,
        logo: {
          "@type": "ImageObject",
          url: `${baseUrl}/images/riga-transparent.png`,
          caption: "RIGA Dance Troupe and Academy Logo",
        },
        image: `${baseUrl}/riga.jpeg`,
        description:
          "RIGA Dance Troupe and Academy in Battaramulla, Sri Lanka — elite live stage performances for weddings, corporate events, concerts & music videos, plus dance training.",
        telephone: "+94763401285",
        email: "inforigadance@gmail.com",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Battaramulla",
          addressRegion: "Western Province",
          postalCode: "10120",
          addressCountry: "LK",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: 6.8972,
          longitude: 79.9192,
        },
        priceRange: "$$",
        sameAs: [
          "https://www.facebook.com/share/1CutVhHXyT/?mibextid=wwXIfr",
          "https://www.tiktok.com/@rigadancetroupe?_r=1&_t=ZS-9CJ6l2D7ufX",
          "https://wa.me/94763401285",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: baseUrl,
        name: "RIGA Dance Troupe and Academy",
        description: "RIGA Dance Troupe and Academy in Battaramulla, Sri Lanka.",
        publisher: {
          "@id": `${baseUrl}/#organization`,
        },
        inLanguage: "en-US",
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}
