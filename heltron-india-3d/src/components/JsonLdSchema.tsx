import { brand } from "@/config/brand.config";
import { PRODUCTS } from "@/data/products";

/** The shared graph has no draft model, guessed location, review or legal data. */
export default function JsonLdSchema() {
  const site = brand.origin;
  const company = site + "/#organization";
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": site + "/#website",
        name: brand.title,
        url: site,
        publisher: { "@id": company },
        inLanguage: "en-IN",
      },
      {
        "@type": "Organization",
        "@id": company,
        name: brand.title,
        alternateName: brand.studio,
        url: site,
        logo: site + brand.logo,
        telephone: "+" + brand.whatsapp,
        areaServed: "IN",
        sameAs: [
          "https://www.youtube.com/@Heltronindia",
          "https://www.linkedin.com/in/heltron-batteries-352579380/",
          "https://www.instagram.com/heltron.india/",
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Heltron power systems",
          itemListElement: PRODUCTS.map((p) => ({
            "@type": "Offer",
            price: p.sellingPrice,
            priceCurrency: "INR",
            availability: "https://schema.org/" + (p.inStock ? "InStock" : "OutOfStock"),
            url: site + "/products/" + p.slug,
            itemOffered: {
              "@type": "Product",
              name: p.name,
              sku: p.sku,
              image: site + p.image,
              brand: { "@type": "Brand", name: brand.name },
              description: p.shortDescription,
            },
          })),
        },
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
