import { MetadataRoute } from "next";
import { PRODUCTS } from "@/data/products";
import { BLOG_POSTS } from "@/data/blogs";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.heltronindia.com";
  const currentDate = new Date();

  const staticRoutes: {
    path: string;
    priority: number;
    changeFrequency: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  }[] = [
    { path: "", priority: 1.0, changeFrequency: "daily" },
    { path: "/products", priority: 0.9, changeFrequency: "daily" },
    { path: "/shop", priority: 0.9, changeFrequency: "daily" },
    { path: "/solar-solutions", priority: 0.9, changeFrequency: "weekly" },
    { path: "/inverters", priority: 0.9, changeFrequency: "weekly" },
    { path: "/commercial-solutions", priority: 0.8, changeFrequency: "weekly" },
    { path: "/e-ride", priority: 0.8, changeFrequency: "weekly" },
    { path: "/load-calculator", priority: 0.8, changeFrequency: "monthly" },
    { path: "/compare", priority: 0.8, changeFrequency: "weekly" },
    { path: "/store-locator", priority: 0.8, changeFrequency: "weekly" },
    { path: "/become-a-partner", priority: 0.8, changeFrequency: "monthly" },
    { path: "/about-us", priority: 0.8, changeFrequency: "monthly" },
    { path: "/blogs", priority: 0.8, changeFrequency: "daily" },
    { path: "/contact-us", priority: 0.8, changeFrequency: "monthly" },
    { path: "/support", priority: 0.8, changeFrequency: "monthly" },
    { path: "/warranty-policy", priority: 0.7, changeFrequency: "monthly" },
    { path: "/sustainability-and-epr", priority: 0.7, changeFrequency: "monthly" },
    { path: "/media-room", priority: 0.7, changeFrequency: "weekly" },
    { path: "/careers", priority: 0.7, changeFrequency: "monthly" },
    { path: "/privacy-policy", priority: 0.5, changeFrequency: "yearly" },
    { path: "/terms-and-conditions", priority: 0.5, changeFrequency: "yearly" },
    { path: "/cancellation-and-returns", priority: 0.5, changeFrequency: "yearly" },
  ];

  const staticUrls: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: currentDate,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const productUrls: MetadataRoute.Sitemap = PRODUCTS.map((product) => ({
    url: `${baseUrl}/products/${product.slug}`,
    lastModified: currentDate,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const blogUrls: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: `${baseUrl}/blogs/${post.slug}`,
    lastModified: post.updatedDate ? new Date(post.updatedDate) : new Date(post.publishedDate),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticUrls, ...productUrls, ...blogUrls];
}
