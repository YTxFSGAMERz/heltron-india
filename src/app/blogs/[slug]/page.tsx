"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Calendar,
  Clock,
  User,
  Share2,
  ChevronRight,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Info,
  Check,
  Copy,
  PhoneCall,
  ShieldCheck,
  Zap,
  ShoppingBag,
  ExternalLink,
  ChevronDown
} from "lucide-react";
import { BLOG_POSTS, BlogPost, BlogSection } from "@/data/blogs";

export default function BlogDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const post: BlogPost = useMemo(() => {
    return BLOG_POSTS.find((p) => p.slug === slug) || BLOG_POSTS[0];
  }, [slug]);

  const relatedPosts = useMemo(() => {
    return BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);
  }, [post.slug]);

  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const shareOnWhatsApp = () => {
    if (typeof window !== "undefined") {
      const url = encodeURIComponent(window.location.href);
      const text = encodeURIComponent(`Read this technical guide on Heltron: "${post.title}"\n${url}`);
      window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
    }
  };

  const shareOnLinkedIn = () => {
    if (typeof window !== "undefined") {
      const url = encodeURIComponent(window.location.href);
      window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, "_blank");
    }
  };

  const shareOnTwitter = () => {
    if (typeof window !== "undefined") {
      const url = encodeURIComponent(window.location.href);
      const text = encodeURIComponent(`Check out "${post.title}" by @HeltronIndia`);
      window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, "_blank");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-gray-900 pb-20 font-sans">
      {/* Breadcrumb Navigation */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-3.5 flex items-center gap-2 text-xs text-gray-600 flex-wrap">
          <Link href="/" className="hover:text-heltron-red transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
          <Link href="/blogs" className="hover:text-heltron-red transition-colors">
            Knowledge Hub
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
          <span className="text-gray-500">{post.category}</span>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
          <span className="font-semibold text-gray-900 truncate max-w-[280px] sm:max-w-md">
            {post.title}
          </span>
        </div>
      </div>

      {/* Article Header & Hero */}
      <header className="bg-white border-b border-gray-200 py-10 sm:py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-8">
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-heltron-red">
              {post.category}
            </span>
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-gray-400" />
              Published {post.publishedDate}
            </span>
            {post.updatedDate && (
              <>
                <span className="text-gray-300">•</span>
                <span className="text-xs text-gray-500">Updated {post.updatedDate}</span>
              </>
            )}
            <span className="text-gray-300">•</span>
            <span className="text-xs font-semibold text-red-600 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {post.readTime}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 leading-tight mb-5">
            {post.title}
          </h1>

          <p className="text-sm sm:text-base text-gray-600 leading-relaxed mb-6 font-normal">
            {post.excerpt}
          </p>

          {/* Author Card & Social Share Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full overflow-hidden bg-gray-200 shrink-0 border border-gray-300">
                <img
                  src={post.author.avatar || "/images/corporate/engineer-quality-testing.jpg"}
                  alt={post.author.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <div className="text-xs font-bold text-gray-900">{post.author.name}</div>
                <div className="text-[11px] text-gray-500">{post.author.role}</div>
              </div>
            </div>

            {/* Social Share Buttons */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-500 mr-1 flex items-center gap-1">
                <Share2 className="w-3.5 h-3.5" /> Share:
              </span>
              <button
                onClick={shareOnWhatsApp}
                title="Share on WhatsApp"
                className="px-2.5 py-1.5 rounded-lg bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#128C7E] text-xs font-bold transition-colors"
              >
                WhatsApp
              </button>
              <button
                onClick={shareOnLinkedIn}
                title="Share on LinkedIn"
                className="px-2.5 py-1.5 rounded-lg bg-[#0077B5]/10 hover:bg-[#0077B5]/20 text-[#0077B5] text-xs font-bold transition-colors"
              >
                LinkedIn
              </button>
              <button
                onClick={shareOnTwitter}
                title="Share on X"
                className="px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition-colors"
              >
                X / Twitter
              </button>
              <button
                onClick={handleCopyLink}
                title="Copy Article URL"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold transition-colors"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-green-600" />
                    <span className="text-green-700">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-gray-500" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Body with Sticky Sidebar Table of Contents */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Sticky Left Sidebar (TOC & Author Box) */}
          <aside className="lg:col-span-4 order-2 lg:order-1">
            <div className="sticky top-6 space-y-6">
              {/* Table of Contents */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-heltron-red" />
                  Table of Contents
                </div>
                <nav className="space-y-1">
                  {post.tableOfContents.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className="block py-1.5 px-2 rounded-lg text-xs font-medium text-gray-600 hover:text-heltron-red hover:bg-red-50/50 transition-colors"
                    >
                      {item.title}
                    </a>
                  ))}
                </nav>
              </div>

              {/* Author Bio Box */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100 border border-gray-200">
                    <img
                      src={post.author.avatar || "/images/corporate/engineer-quality-testing.jpg"}
                      alt={post.author.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-900">{post.author.name}</h4>
                    <p className="text-[11px] text-gray-500">{post.author.role}</p>
                  </div>
                </div>
                {post.author.bio && (
                  <p className="text-xs text-gray-600 leading-relaxed border-t border-gray-100 pt-3">
                    {post.author.bio}
                  </p>
                )}
              </div>

              {/* Engineering Helpline */}
              <div className="bg-gradient-to-br from-gray-900 to-[#1E293B] text-white rounded-2xl p-6 shadow-sm space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-400">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  Need Sizing Assistance?
                </div>
                <h4 className="text-sm font-bold leading-snug">
                  Speak Directly with Heltron Technical Support
                </h4>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Have questions about net metering, solar battery Ah ratings, or inverter compatibility?
                </p>
                <div className="pt-2">
                  <a
                    href="tel:+917975319194"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-heltron-red hover:bg-red-700 text-white text-xs font-bold transition-all shadow-md"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    +91 79753 19194
                  </a>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Article Content */}
          <article className="lg:col-span-8 order-1 lg:order-2 space-y-8">
            {/* High-Resolution Hero Banner */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <img
                src={post.heroImage}
                alt={post.title}
                className="w-full h-72 sm:h-96 object-cover"
              />
              {post.heroImageCaption && (
                <div className="p-3.5 text-xs text-gray-500 bg-gray-50 border-t border-gray-200">
                  {post.heroImageCaption}
                </div>
              )}
            </div>

            {/* Structured Article Sections */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-10 shadow-sm space-y-10">
              {post.sections.map((section, idx) => (
                <section key={section.id || idx} id={section.id} className="scroll-mt-6 space-y-4">
                  {section.heading && (
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900 pb-2 border-b border-gray-100">
                      {section.heading}
                    </h2>
                  )}

                  {section.subheading && (
                    <h3 className="text-base font-bold text-gray-800">
                      {section.subheading}
                    </h3>
                  )}

                  {section.paragraphs.map((p, pIdx) => (
                    <p key={pIdx} className="text-sm text-gray-700 leading-relaxed font-normal">
                      {p}
                    </p>
                  ))}

                  {/* Bullet points */}
                  {section.bulletPoints && section.bulletPoints.length > 0 && (
                    <ul className="space-y-2.5 my-3 pl-1">
                      {section.bulletPoints.map((bp, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-700">
                          <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                          <span>{bp}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Callout box */}
                  {section.calloutBox && (
                    <div
                      className={`p-4 rounded-xl border text-xs sm:text-sm leading-relaxed my-4 flex items-start gap-3 ${
                        section.calloutBox.type === "warning"
                          ? "bg-amber-50 border-amber-200 text-amber-900"
                          : section.calloutBox.type === "tip"
                          ? "bg-blue-50 border-blue-200 text-blue-900"
                          : "bg-gray-50 border-gray-200 text-gray-800"
                      }`}
                    >
                      {section.calloutBox.type === "warning" ? (
                        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      ) : (
                        <Lightbulb className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="font-bold mb-1">{section.calloutBox.title}</div>
                        <div>{section.calloutBox.text}</div>
                      </div>
                    </div>
                  )}

                  {/* Responsive Table */}
                  {section.table && (
                    <div className="my-6 overflow-hidden rounded-xl border border-gray-200 shadow-sm">
                      {section.table.caption && (
                        <div className="px-4 py-2.5 bg-gray-100 text-gray-700 text-xs font-bold uppercase tracking-wider border-b border-gray-200">
                          {section.table.caption}
                        </div>
                      )}
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs sm:text-sm">
                          <thead className="bg-gray-50 text-gray-900 font-bold border-b border-gray-200">
                            <tr>
                              {section.table.headers.map((h, hIdx) => (
                                <th key={hIdx} className="px-4 py-3 whitespace-nowrap">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {section.table.rows.map((row, rIdx) => (
                              <tr
                                key={rIdx}
                                className={rIdx % 2 === 0 ? "bg-white" : "bg-gray-50/60"}
                              >
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className={`px-4 py-3 text-gray-700 ${
                                      cIdx === 0 ? "font-semibold text-gray-900" : ""
                                    }`}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </section>
              ))}

              {/* Tags list */}
              <div className="pt-6 border-t border-gray-100 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-gray-500 mr-1">Filed Under:</span>
                {post.tags.map((tag, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Recommended Product Banner */}
            {post.recommendedProduct && (
              <div className="bg-gradient-to-r from-red-50 via-white to-red-50 rounded-2xl border-2 border-red-200 p-6 sm:p-8 shadow-sm">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-heltron-red mb-1">
                  Recommended Battery for this Setup
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-gray-900 mb-4">
                  {post.recommendedProduct.name}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                  <div className="sm:col-span-4 h-40 bg-white rounded-xl overflow-hidden border border-gray-200">
                    <img
                      src={post.recommendedProduct.image}
                      alt={post.recommendedProduct.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="sm:col-span-8 space-y-3">
                    <span className="inline-block px-2.5 py-1 rounded bg-red-600 text-white text-[10px] font-extrabold">
                      {post.recommendedProduct.badge}
                    </span>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {post.recommendedProduct.description}
                    </p>
                    <div className="flex items-baseline gap-3">
                      <span className="text-2xl font-black text-gray-900">
                        ₹{post.recommendedProduct.sellingPrice.toLocaleString()}
                      </span>
                      <span className="text-xs text-gray-400 line-through">
                        MRP ₹{post.recommendedProduct.mrp.toLocaleString()}
                      </span>
                      <span className="text-xs font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded">
                        Save ₹{(post.recommendedProduct.mrp - post.recommendedProduct.sellingPrice).toLocaleString()}
                      </span>
                    </div>

                    <div className="pt-2 flex flex-wrap gap-3">
                      <Link
                        href={post.recommendedProduct.link}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-heltron-red hover:bg-red-700 text-white font-bold text-xs transition-all shadow-md shadow-red-900/20"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        View Battery Specs &amp; Order
                      </Link>
                      <Link
                        href="/load-calculator"
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 font-semibold text-xs transition-all"
                      >
                        Calculate Load Backup Hours
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Related Articles Carousel / List */}
            <div className="pt-6">
              <h3 className="text-lg font-black text-gray-900 mb-4">
                Related Technical Reading &amp; Guides
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {relatedPosts.map((rp) => (
                  <Link
                    key={rp.slug}
                    href={`/blogs/${rp.slug}`}
                    className="bg-white rounded-xl border border-gray-200 p-4 hover:border-red-300 transition-all flex flex-col justify-between group shadow-sm hover:shadow"
                  >
                    <div>
                      <span className="text-[10px] font-bold text-heltron-red uppercase tracking-wider">
                        {rp.category}
                      </span>
                      <h4 className="text-xs font-bold text-gray-900 mt-1 leading-snug group-hover:text-heltron-red transition-colors line-clamp-2">
                        {rp.title}
                      </h4>
                      <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">
                        {rp.excerpt}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-gray-100 mt-3 flex items-center justify-between text-[10px] text-gray-500 font-medium">
                      <span>{rp.readTime}</span>
                      <span className="text-heltron-red font-bold flex items-center gap-0.5">
                        Read <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Back to all articles link */}
            <div className="pt-4 text-center">
              <Link
                href="/blogs"
                className="inline-flex items-center gap-2 text-xs font-bold text-gray-600 hover:text-heltron-red transition-colors"
              >
                ← Back to All Knowledge Hub Articles
              </Link>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
