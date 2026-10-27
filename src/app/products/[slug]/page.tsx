import React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRODUCTS, Product } from "@/data/products";
import ProductDetailClient from "@/components/products/ProductDetailClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = PRODUCTS.find((p) => p.slug === slug);

  if (!product) {
    return {
      title: "Product Not Found | Heltron India",
      description: "The requested Heltron energy storage product could not be found.",
    };
  }

  const title = `${product.name} - Price & Specs | Heltron India`;
  const description = `${product.shortDescription} Features ${product.warranty} warranty, ₹2,000 old battery exchange rebate & doorstep installation. Direct factory price: ₹${product.sellingPrice.toLocaleString()}.`;
  const canonicalUrl = `https://www.heltronindia.com/products/${product.slug}`;
  const imageUrl = `https://www.heltronindia.com${product.image}`;

  return {
    title,
    description,
    keywords: [
      product.name,
      product.sku,
      `${product.capacity} battery`,
      "Heltron battery Bangalore",
      "inverter battery factory price",
      "tall tubular battery",
      "old battery scrap exchange",
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "Heltron India",
      images: [
        {
          url: imageUrl,
          width: 800,
          height: 800,
          alt: product.name,
        },
      ],
      type: "website",
      locale: "en_IN",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = PRODUCTS.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `https://www.heltronindia.com/products/${product.slug}#product`,
    name: product.name,
    image: [`https://www.heltronindia.com${product.image}`],
    description: product.shortDescription,
    sku: product.sku,
    mpn: product.sku,
    brand: {
      "@type": "Brand",
      name: "Heltron India",
    },
    manufacturer: {
      "@type": "Organization",
      name: "Heltron Batteries India Private Limited",
      url: "https://www.heltronindia.com",
    },
    offers: {
      "@type": "Offer",
      url: `https://www.heltronindia.com/products/${product.slug}`,
      priceCurrency: "INR",
      price: product.sellingPrice,
      priceValidUntil: "2027-12-31",
      itemCondition: "https://schema.org/NewCondition",
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: "Heltron India",
      },
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.8",
      reviewCount: "142",
      bestRating: "5",
      worstRating: "1",
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://www.heltronindia.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Products",
        item: "https://www.heltronindia.com/products",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.name,
        item: `https://www.heltronindia.com/products/${product.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema),
        }}
      />
      <ProductDetailClient initialProduct={product} />
    </>
  );
}
