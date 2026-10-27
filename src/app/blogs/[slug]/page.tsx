import React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { BLOG_POSTS, BlogPost } from "@/data/blogs";
import BlogDetailClient from "@/components/blogs/BlogDetailClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);

  if (!post) {
    return {
      title: "Article Not Found | Heltron India Knowledge Hub",
      description: "The requested technical guide or engineering paper could not be found.",
    };
  }

  const title = `${post.title} | Heltron India Knowledge Hub`;
  const description = post.excerpt;
  const canonicalUrl = `https://www.heltronindia.com/blogs/${post.slug}`;
  const imageUrl = post.heroImage.startsWith("http")
    ? post.heroImage
    : `https://www.heltronindia.com${post.heroImage}`;

  return {
    title,
    description,
    keywords: [...post.tags, post.category, "Heltron India", "Battery Engineering Guide"],
    authors: [{ name: post.author.name, url: "https://www.heltronindia.com/about-us" }],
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
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
      type: "article",
      publishedTime: post.publishedDate,
      modifiedTime: post.updatedDate || post.publishedDate,
      authors: [post.author.name],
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

export default async function BlogDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `https://www.heltronindia.com/blogs/${post.slug}#article`,
    headline: post.title,
    description: post.excerpt,
    image: [
      post.heroImage.startsWith("http")
        ? post.heroImage
        : `https://www.heltronindia.com${post.heroImage}`,
    ],
    datePublished: post.publishedDate,
    dateModified: post.updatedDate || post.publishedDate,
    author: {
      "@type": "Person",
      name: post.author.name,
      jobTitle: post.author.role,
      worksFor: {
        "@type": "Organization",
        name: "Heltron Batteries India Private Limited",
        url: "https://www.heltronindia.com",
      },
    },
    publisher: {
      "@type": "Organization",
      name: "Heltron Batteries India Private Limited",
      url: "https://www.heltronindia.com",
      logo: {
        "@type": "ImageObject",
        url: "https://www.heltronindia.com/images/brand/heltron-logo-red.jpg",
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://www.heltronindia.com/blogs/${post.slug}`,
    },
    keywords: post.tags.join(", "),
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
        name: "Knowledge Hub",
        item: "https://www.heltronindia.com/blogs",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: `https://www.heltronindia.com/blogs/${post.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema),
        }}
      />
      <BlogDetailClient post={post} relatedPosts={relatedPosts} />
    </>
  );
}
