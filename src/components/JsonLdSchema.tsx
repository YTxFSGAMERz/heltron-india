import React from "react";

export default function JsonLdSchema() {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://www.heltronindia.com/#organization",
    name: "Heltron India",
    legalName: "Heltron Batteries India Private Limited",
    url: "https://www.heltronindia.com",
    logo: "https://www.heltronindia.com/images/corporate/nelamangala-plant-aerial.jpg",
    description:
      "Heltron Batteries India Pvt. Ltd. - India's premier industrial power backup and battery manufacturer. Specializing in Hadi 100-bar spine matrix tall tubular batteries, pure sine wave inverters, and PM Surya Ghar solar rooftop solutions.",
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

  return (
    <>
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
    </>
  );
}
