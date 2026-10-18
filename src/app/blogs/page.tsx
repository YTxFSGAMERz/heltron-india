"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  BookOpen,
  Calendar,
  Clock,
  User,
  ArrowRight,
  Search,
  Filter,
  ChevronRight,
  Sparkles,
  Zap,
  Sun,
  Wrench,
  Cpu,
  Layers,
  CheckCircle2,
  Share2,
  Mail,
  Check,
  X
} from "lucide-react";
import { BLOG_POSTS, BlogPost } from "@/data/blogs";

export default function BlogsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");

  const categories = [
    "ALL",
    "Solar Energy",
    "Battery Engineering",
    "Maintenance Guide",
    "Technical Whitepaper",
    "Consumer Buying Guide"
  ];

  // Featured article is the PM Surya Ghar guide or the flagged featured one
  const featuredArticle = useMemo(() => {
    return BLOG_POSTS.find((p) => p.featured) || BLOG_POSTS[0];
  }, []);

  const filteredPosts = useMemo(() => {
    return BLOG_POSTS.filter((post) => {
      const matchCategory =
        selectedCategory === "ALL" || post.category === selectedCategory;
      const matchSearch =
        searchQuery.trim() === "" ||
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.author.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchCategory && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterSubscribed(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-gray-900 pb-20 font-sans">
      {/* Breadcrumb Navigation */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-3.5 flex items-center gap-2 text-xs text-gray-600">
          <Link href="/" className="hover:text-heltron-red transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="font-semibold text-gray-900">Knowledge Hub &amp; Technical Blogs</span>
        </div>
      </div>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#0B1528] via-[#112240] to-[#1E3A8A] text-white py-14 lg:py-18 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-red-400 font-semibold text-xs mb-4">
              <BookOpen className="w-4 h-4 text-red-400" />
              <span className="text-gray-200">Heltron Engineering &amp; Consumer Knowledge Hub</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-4 leading-tight">
              Solar &amp; Battery Engineering Knowledge Hub
            </h1>
            <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-6">
              In-depth technical whitepapers, government DBT subsidy guides, metallurgy breakdowns,
              and practical homeowner sizing methodologies curated by Heltron’s electrochemical and solar engineers.
            </p>

            {/* Quick Search Bar in Hero */}
            <div className="relative max-w-xl">
              <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search topics (e.g., PM Surya Ghar, tall tubular, C10 vs C20, BESCOM)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-10 py-3 rounded-xl bg-white text-gray-900 placeholder-gray-400 text-xs sm:text-sm font-medium shadow-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 mt-8 space-y-12">
        {/* Category Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-gray-200">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? "bg-heltron-red text-white shadow-sm"
                  : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
              }`}
            >
              {cat === "ALL" ? "All Articles" : cat}
            </button>
          ))}
        </div>

        {/* Featured Article Hero Banner (Shown when no search query and on ALL or Solar) */}
        {!searchQuery && (selectedCategory === "ALL" || selectedCategory === "Solar Energy") && (
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
              <div className="lg:col-span-7 relative h-72 lg:h-auto min-h-[320px] bg-gray-100">
                <img
                  src={featuredArticle.heroImage}
                  alt={featuredArticle.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 flex gap-2">
                  <span className="px-3 py-1 rounded-md text-xs font-extrabold bg-heltron-red text-white shadow-md">
                    FEATURED GUIDE
                  </span>
                  <span className="px-3 py-1 rounded-md text-xs font-bold bg-gray-900/80 backdrop-blur-md text-white">
                    {featuredArticle.category}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                    <span className="flex items-center gap-1 font-semibold text-gray-700">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      {featuredArticle.publishedDate}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-semibold text-red-600">
                      <Clock className="w-3.5 h-3.5" />
                      {featuredArticle.readTime}
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-black text-gray-900 leading-snug mb-3 hover:text-heltron-red transition-colors">
                    <Link href={`/blogs/${featuredArticle.slug}`}>
                      {featuredArticle.title}
                    </Link>
                  </h2>

                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-6">
                    {featuredArticle.excerpt}
                  </p>

                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100 mb-6">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 shrink-0">
                      <img
                        src={featuredArticle.author.avatar || "/images/corporate/engineer-quality-testing.jpg"}
                        alt={featuredArticle.author.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-gray-900">{featuredArticle.author.name}</div>
                      <div className="text-[11px] text-gray-500">{featuredArticle.author.role}</div>
                    </div>
                  </div>
                </div>

                <div>
                  <Link
                    href={`/blogs/${featuredArticle.slug}`}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-heltron-red hover:bg-red-700 text-white font-bold text-xs transition-all shadow-md shadow-red-900/20"
                  >
                    Read Complete Guide &amp; Subsidy Tables
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Grid of Articles */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-black text-gray-900">
              {searchQuery ? `Search Results for "${searchQuery}"` : "All Technical Articles & Guides"}
              <span className="text-xs font-normal text-gray-500 ml-2">
                ({filteredPosts.length} {filteredPosts.length === 1 ? "article" : "articles"})
              </span>
            </h3>
          </div>

          {filteredPosts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
              <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h4 className="text-base font-bold text-gray-800">No matching articles found</h4>
              <p className="text-xs text-gray-500 mt-1">
                Try searching for broader keywords like "battery", "solar", "tubular", or "inverter".
              </p>
              <button
                onClick={() => {
                  setSelectedCategory("ALL");
                  setSearchQuery("");
                }}
                className="mt-4 px-4 py-2 rounded-lg bg-gray-900 text-white text-xs font-bold hover:bg-gray-800"
              >
                Clear Search &amp; Show All
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {filteredPosts.map((post) => (
                <article
                  key={post.slug}
                  className="bg-white rounded-2xl border border-gray-200 hover:border-red-300 shadow-sm hover:shadow-md transition-all flex flex-col overflow-hidden group"
                >
                  <Link href={`/blogs/${post.slug}`} className="relative h-48 w-full bg-gray-100 overflow-hidden block">
                    <img
                      src={post.heroImage}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-gray-900/85 backdrop-blur-md text-white">
                        {post.category}
                      </span>
                    </div>
                  </Link>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-3 text-[11px] text-gray-500 mb-2">
                        <span>{post.publishedDate}</span>
                        <span>•</span>
                        <span className="font-semibold text-red-600 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {post.readTime}
                        </span>
                      </div>

                      <h4 className="text-base font-bold text-gray-900 leading-snug group-hover:text-heltron-red transition-colors mb-3">
                        <Link href={`/blogs/${post.slug}`}>
                          {post.title}
                        </Link>
                      </h4>

                      <p className="text-xs text-gray-600 leading-relaxed mb-4 line-clamp-3">
                        {post.excerpt}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {post.tags.slice(0, 3).map((tag, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded text-[10px] font-medium bg-gray-100 text-gray-600"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                      <div className="text-[11px]">
                        <span className="text-gray-400">By </span>
                        <span className="font-semibold text-gray-800">{post.author.name}</span>
                      </div>
                      <Link
                        href={`/blogs/${post.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-heltron-red hover:text-red-700"
                      >
                        Read Post
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Newsletter Subscription Box */}
        <section className="bg-gradient-to-br from-gray-900 to-[#1E293B] rounded-2xl p-8 sm:p-12 text-white relative overflow-hidden">
          <div className="max-w-2xl relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 text-red-400 font-bold text-xs mb-3">
              <Mail className="w-3.5 h-3.5" />
              Heltron Clean Energy Newsletter
            </div>
            <h3 className="text-2xl sm:text-3xl font-black mb-3">
              Subscribe to South India's Top Clean Energy Digest
            </h3>
            <p className="text-xs sm:text-sm text-gray-300 leading-relaxed mb-6">
              Receive verified updates on DISCOM net metering circulars, PM Surya Ghar central subsidy releases,
              battery longevity guides, and engineering whitepapers directly in your inbox. No spam.
            </p>

            {newsletterSubscribed ? (
              <div className="p-4 bg-green-500/20 border border-green-500/40 rounded-xl text-green-300 text-xs font-semibold flex items-center gap-2">
                <Check className="w-4 h-4 text-green-400" />
                Thank you! You are now subscribed to the Heltron Clean Energy Technical Digest.
              </div>
            ) : (
              <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md">
                <input
                  type="email"
                  required
                  placeholder="Enter your email address..."
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-white/10 text-white placeholder-gray-400 border border-white/20 text-xs focus:outline-none focus:ring-2 focus:ring-red-500 flex-1"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-heltron-red hover:bg-red-700 text-white font-bold text-xs transition-all shadow-md shadow-red-900/30"
                >
                  Subscribe Free
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
