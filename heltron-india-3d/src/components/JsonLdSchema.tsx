import React from "react";

export default function JsonLdSchema() {
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": "https://www.heltronindia.com/#website",
    name: "Heltron India",
    url: "https://www.heltronindia.com",
    description:
      "India's premier manufacturer of industrial tall tubular batteries, pure sine wave inverters, and PM Surya Ghar solar rooftop solutions.",
    potentialAction: {
      "@type": "SearchAction",
      target: "https://www.heltronindia.com/products?search={search_term_string}",
      "query-input": "required name=search_term_string",
    },
  };

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://www.heltronindia.com/#organization",
    name: "Heltron India",
    legalName: "Heltron Batteries India Private Limited",
    url: "https://www.heltronindia.com",
    logo: "https://www.heltronindia.com/images/brand/heltron-logo-red.jpg",
    description:
      "Heltron Batteries India Pvt. Ltd. - India's premier industrial power backup and battery manufacturer. Specializing in German Hadi 100-bar spine matrix tall tubular batteries, pure sine wave inverters, and PM Surya Ghar solar rooftop solutions.",
    foundingDate: "2018",
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+91-79753-19194",
        contactType: "customer service",
        areaServed: "IN",
        availableLanguage: ["en", "hi", "kn"],
        contactOption: "TollFree",
      },
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress: "JP Nagar 7th Phase",
      addressLocality: "Bengaluru",
      addressRegion: "Karnataka",
      postalCode: "560078",
      addressCountry: "IN",
    },
    sameAs: [
      "https://www.facebook.com/heltronindia",
      "https://twitter.com/heltronindia",
      "https://www.linkedin.com/company/heltron-india",
      "https://www.instagram.com/heltronindia",
      "https://www.youtube.com/@heltronindia",
    ],
  };

  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "Manufacturer"],
    "@id": "https://www.heltronindia.com/#nelamangala-plant",
    name: "Heltron Nelamangala Battery Manufacturing Plant",
    image: "https://www.heltronindia.com/images/corporate/factory-automated-line.jpg",
    url: "https://www.heltronindia.com",
    telephone: "+91-79753-19194",
    priceRange: "₹₹₹",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Plot 42-B, KIADB Industrial Area",
      addressLocality: "Nelamangala, Bengaluru Rural",
      addressRegion: "Karnataka",
      postalCode: "562130",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 13.0982,
      longitude: 77.3892,
    },
    openingHours: "Mo-Sa 08:00-20:00",
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
        opens: "08:00",
        closes: "20:00",
      },
    ],
  };

  const batteryStoreSchema = {
    "@context": "https://schema.org",
    "@type": ["AutoPartsStore", "Store"],
    "@id": "https://www.heltronindia.com/#store",
    name: "Heltron Power & Online Battery Store",
    alternateName: "Heltron India #1 Battery Store",
    url: "https://www.heltronindia.com/products",
    logo: "https://www.heltronindia.com/images/brand/heltron-logo-red.jpg",
    image: "https://www.heltronindia.com/images/brand/heltron-banner-150ah.jpg",
    description:
      "India's #1 direct-from-factory online and retail battery store. Tall tubular inverter batteries with German Hadi 100-bar spine technology, pure sine wave inverters, solar power kits, and instant doorstep scrap battery exchange rebate.",
    telephone: "+91-79753-19194",
    priceRange: "₹₹ - ₹₹₹₹",
    currenciesAccepted: "INR",
    paymentAccepted: "Cash, Credit Card, Debit Card, UPI, Net Banking",
    address: {
      "@type": "PostalAddress",
      streetAddress: "JP Nagar 7th Phase",
      addressLocality: "Bengaluru",
      addressRegion: "Karnataka",
      postalCode: "560078",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 12.8912,
      longitude: 77.5854,
    },
    areaServed: [
      {
        "@type": "City",
        name: "Bengaluru",
      },
      {
        "@type": "State",
        name: "Karnataka",
      },
      {
        "@type": "Country",
        name: "India",
      },
    ],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "00:00",
        closes: "23:59",
      },
    ],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      reviewCount: "1450",
      bestRating: "5",
      worstRating: "1",
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Heltron Factory-Direct Inverter Batteries & Solar Systems",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Product",
            name: "Heltron 150Ah Tall Tubular Inverter Battery (HTB-150TT)",
            url: "https://www.heltronindia.com/products/heltron-150ah-tall-tubular",
            price: "11999",
            priceCurrency: "INR",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Product",
            name: "Heltron 200Ah Heavy-Duty Tall Tubular Battery (HTB-200TT)",
            url: "https://www.heltronindia.com/products/heltron-200ah-tall-tubular",
            price: "14999",
            priceCurrency: "INR",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Product",
            name: "Heltron 220Ah Commercial Jumbo Tubular Battery (HTB-220TT)",
            url: "https://www.heltronindia.com/products/heltron-220ah-tall-tubular",
            price: "16999",
            priceCurrency: "INR",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Product",
            name: "Heltron 1100VA Pure Sine Wave Inverter (HSI-1100SW)",
            url: "https://www.heltronindia.com/products/heltron-1100va-pure-sine-wave-inverter",
            price: "5499",
            priceCurrency: "INR",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Product",
            name: "Heltron PM Surya Ghar 3kW Hybrid Solar System Kit",
            url: "https://www.heltronindia.com/products/heltron-solar-rooftop-kit-3kw",
            price: "145000",
            priceCurrency: "INR",
          },
        },
      ],
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(localBusinessSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(batteryStoreSchema),
        }}
      />
    </>
  );
}
