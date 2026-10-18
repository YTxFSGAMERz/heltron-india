"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Newspaper,
  Calendar,
  MapPin,
  Download,
  Share2,
  ExternalLink,
  ChevronRight,
  Search,
  Filter,
  CheckCircle2,
  Mail,
  Phone,
  Building2,
  FileText,
  Camera,
  Layers,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Check,
  Copy,
  Clock,
  Printer,
  X,
  UserCheck
} from "lucide-react";
import { PRESS_RELEASES, PRESS_KIT_ASSETS, MEDIA_CONTACTS, PressRelease } from "@/data/pressReleases";
import { CORPORATE_MEDIA } from "@/data/mediaAssets";

export default function MediaRoomPage() {
  const [selectedYear, setSelectedYear] = useState<number | "ALL">("ALL");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeRelease, setActiveRelease] = useState<PressRelease | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadSuccessId, setDownloadSuccessId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Media Inquiry Form State
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    journalistName: "",
    mediaOutlet: "",
    email: "",
    phone: "",
    topic: "Editorial Interview / Statement",
    deadline: "",
    queryDetails: ""
  });

  const categories = useMemo(() => {
    const set = new Set<string>();
    PRESS_RELEASES.forEach((pr) => set.add(pr.category));
    return ["ALL", ...Array.from(set)];
  }, []);

  const filteredReleases = useMemo(() => {
    return PRESS_RELEASES.filter((pr) => {
      const matchYear = selectedYear === "ALL" || pr.year === selectedYear;
      const matchCategory = selectedCategory === "ALL" || pr.category === selectedCategory;
      const matchSearch =
        searchQuery.trim() === "" ||
        pr.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pr.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pr.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pr.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchYear && matchCategory && matchSearch;
    });
  }, [selectedYear, selectedCategory, searchQuery]);

  const handleDownloadAsset = (assetId: string) => {
    setDownloadingId(assetId);
    setTimeout(() => {
      setDownloadingId(null);
      setDownloadSuccessId(assetId);
      setTimeout(() => setDownloadSuccessId(null), 3000);
    }, 1200);
  };

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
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
          <Link href="/about-us" className="hover:text-heltron-red transition-colors">
            Corporate
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="font-semibold text-gray-900">Corporate Media Room & Press Center</span>
        </div>
      </div>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0A192F] text-white py-16 lg:py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-heltron-red font-semibold text-xs mb-4">
              <Newspaper className="w-4 h-4 text-red-400" />
              <span className="text-gray-200">Official News & Press Center</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-5 leading-tight">
              Corporate Media Room &amp; Press Center
            </h1>
            <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-8">
              Official press announcements, executive statements, verified factual disclosures,
              and high-resolution multimedia assets from Heltron Batteries India. For accredited
              journalists, publications, and energy industry analysts.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <a
                href="#press-releases"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-heltron-red hover:bg-red-700 text-white font-semibold transition-all shadow-md shadow-red-900/30"
              >
                View Latest Releases
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#press-kit"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium border border-white/20 transition-all backdrop-blur-sm"
              >
                <Download className="w-4 h-4" />
                Download Press Kit (Logos &amp; B-Roll)
              </a>
              <a
                href="#media-inquiries"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium border border-white/20 transition-all backdrop-blur-sm"
              >
                <Mail className="w-4 h-4" />
                Journalist Inquiry Desk
              </a>
            </div>
          </div>

          {/* Quick Metrics Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-12 pt-8 border-t border-white/10">
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
              <div className="text-2xl sm:text-3xl font-black text-white">2.4 Million</div>
              <div className="text-xs text-gray-300 mt-1">Annual Tubular Battery Capacity</div>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
              <div className="text-2xl sm:text-3xl font-black text-white">50 MW+</div>
              <div className="text-xs text-gray-300 mt-1">Karnataka Solar Synchronized</div>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
              <div className="text-2xl sm:text-3xl font-black text-white">1,200+</div>
              <div className="text-xs text-gray-300 mt-1">Authorised Dealer Service Network</div>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
              <div className="text-2xl sm:text-3xl font-black text-green-400">100% CPCB</div>
              <div className="text-xs text-gray-300 mt-1">EPR Closed-Loop Green Certified</div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 mt-10 space-y-16">
        {/* Section 1: Official Press Releases */}
        <section id="press-releases" className="scroll-mt-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <div className="text-xs font-bold text-heltron-red tracking-wider uppercase mb-1">
                Official Statements &amp; Disclosures
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                Latest Corporate Press Releases
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-xs font-medium text-gray-700 shadow-sm transition-all"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-green-600" />
                    <span>Link Copied!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5 text-gray-500" />
                    <span>Share Press Room</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Filters & Search Toolbar */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 mb-8 shadow-sm flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
            {/* Year Filters */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-gray-500 mr-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Year:
              </span>
              {(["ALL", 2026, 2025] as const).map((year) => (
                <button
                  key={year}
                  onClick={() => setSelectedYear(year)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    selectedYear === year
                      ? "bg-gray-900 text-white shadow-sm"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {year === "ALL" ? "All Years" : year}
                </button>
              ))}
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-bold text-gray-500 mr-1 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" /> Topic:
              </span>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                    selectedCategory === cat
                      ? "bg-heltron-red text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {cat === "ALL" ? "All Categories" : cat}
                </button>
              ))}
            </div>

            {/* Keyword Search */}
            <div className="relative min-w-[240px]">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search releases (e.g., Spine, CPCB, Solar)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 text-xs focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-gray-50/50"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Press Releases Cards Grid */}
          {filteredReleases.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-gray-800">No press releases found</h3>
              <p className="text-xs text-gray-500 mt-1">
                Try selecting a different year or clearing your search keywords.
              </p>
              <button
                onClick={() => {
                  setSelectedYear("ALL");
                  setSelectedCategory("ALL");
                  setSearchQuery("");
                }}
                className="mt-4 px-4 py-2 rounded-lg bg-gray-900 text-white text-xs font-semibold hover:bg-gray-800"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredReleases.map((release) => (
                <article
                  key={release.id}
                  className="bg-white rounded-xl border border-gray-200 hover:border-red-300 shadow-sm hover:shadow-md transition-all flex flex-col overflow-hidden"
                >
                  <div className="relative h-48 w-full bg-gray-100 overflow-hidden">
                    <img
                      src={release.image}
                      alt={release.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-gray-900/85 backdrop-blur-md text-white">
                        {release.category}
                      </span>
                      <span className="px-2 py-1 rounded-md text-[11px] font-bold bg-white/90 backdrop-blur-md text-gray-800">
                        {release.year}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-4 text-[11px] text-gray-500 mb-2">
                        <span className="flex items-center gap-1 font-medium text-gray-700">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          {release.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-gray-400" />
                          {release.location}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-gray-900 leading-snug hover:text-heltron-red transition-colors mb-3">
                        {release.title}
                      </h3>

                      <p className="text-xs text-gray-600 leading-relaxed mb-4 line-clamp-3">
                        {release.summary}
                      </p>

                      {/* Key highlights bullets */}
                      <div className="bg-gray-50 rounded-lg p-3 border border-gray-100 mb-4 space-y-1.5">
                        <div className="text-[10px] font-bold text-gray-700 uppercase tracking-wider">
                          Key Announcement Highlights
                        </div>
                        {release.keyHighlights.slice(0, 2).map((item, i) => (
                          <div key={i} className="flex items-start gap-1.5 text-xs text-gray-600">
                            <CheckCircle2 className="w-3.5 h-3.5 text-green-600 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                      <button
                        onClick={() => setActiveRelease(release)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-heltron-red hover:text-red-700 transition-colors"
                      >
                        Read Full Statement
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setActiveRelease(release)}
                        className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
                        title="View Full Release"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Section 2: Press Kit & Multimedia Assets */}
        <section id="press-kit" className="scroll-mt-8 bg-white rounded-2xl border border-gray-200 p-6 sm:p-10 shadow-sm">
          <div className="max-w-2xl mb-8">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-blue-50 text-blue-700 text-xs font-bold mb-2">
              <Camera className="w-3.5 h-3.5" />
              Journalistic Resources &amp; Media Kit
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
              Official Press Kit &amp; Brand Assets
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-2 leading-relaxed">
              Approved corporate assets for press publications, television broadcasts, digital magazines,
              and syndicated energy journals. Please observe our brand guidelines regarding logo clear space.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PRESS_KIT_ASSETS.map((asset) => (
              <div
                key={asset.id}
                className="bg-gray-50 rounded-xl border border-gray-200 p-5 flex flex-col justify-between hover:bg-gray-50/80 transition-all hover:border-gray-300"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white text-gray-700 border border-gray-200">
                      {asset.category}
                    </span>
                    <span className="text-[11px] font-semibold text-gray-500">
                      {asset.fileSize}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-gray-900 mb-2 leading-snug">
                    {asset.title}
                  </h4>
                  <p className="text-xs text-gray-600 leading-relaxed mb-4">
                    {asset.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-gray-200 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-gray-500 font-semibold">
                    {asset.fileType}
                  </span>
                  <button
                    onClick={() => handleDownloadAsset(asset.id)}
                    disabled={downloadingId === asset.id}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm ${
                      downloadSuccessId === asset.id
                        ? "bg-green-600 text-white"
                        : downloadingId === asset.id
                        ? "bg-gray-400 text-white cursor-wait"
                        : "bg-gray-900 hover:bg-black text-white"
                    }`}
                  >
                    {downloadSuccessId === asset.id ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Downloaded
                      </>
                    ) : downloadingId === asset.id ? (
                      <>
                        <Clock className="w-3.5 h-3.5 animate-spin" />
                        Fetching...
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        Download Asset
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Media Usage Guidelines:</span> All brand marks, executive portraits, and Nelamangala factory b-roll imagery are copyright © 2026 Heltron Batteries India Pvt. Ltd. Authorized for editorial press coverage, industry reports, and accredited academic citations. Commercial re-distribution or modification without written clearance is prohibited.
            </div>
          </div>
        </section>

        {/* Section 3: Media Inquiries Desk & Spokesperson */}
        <section id="media-inquiries" className="scroll-mt-8 bg-gradient-to-br from-white to-gray-50 rounded-2xl border border-gray-200 p-6 sm:p-10 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left: Contact Info & Spokesperson */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <div className="text-xs font-bold text-heltron-red tracking-wider uppercase mb-1">
                  Journalist Inquiries &amp; Briefings
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                  PR &amp; Media Relations Desk
                </h2>
                <p className="text-xs sm:text-sm text-gray-600 mt-2 leading-relaxed">
                  Our corporate communications team assists journalists with executive interviews,
                  technical background briefings, factory tour accreditations, and official statements.
                </p>
              </div>

              {/* Spokesperson Card */}
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-heltron-red font-bold text-lg border border-red-200">
                    <UserCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900">{MEDIA_CONTACTS.spokesperson.name}</h4>
                    <p className="text-xs text-gray-500">{MEDIA_CONTACTS.spokesperson.role}</p>
                  </div>
                </div>
                <div className="space-y-2 text-xs text-gray-600 pt-2 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <a href={`mailto:${MEDIA_CONTACTS.spokesperson.email}`} className="text-heltron-red hover:underline font-medium">
                      {MEDIA_CONTACTS.spokesperson.email}
                    </a>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span>{MEDIA_CONTACTS.spokesperson.directPhone}</span>
                  </div>
                </div>
              </div>

              {/* General Media Desk */}
              <div className="bg-gray-900 text-white rounded-xl p-5 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-red-400">
                  Direct Media Desk Hotlines
                </div>
                <div className="space-y-2 text-xs text-gray-300">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-red-400" />
                    <span className="font-semibold text-white">{MEDIA_CONTACTS.generalEmail}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-red-400" />
                    <span className="font-semibold text-white">{MEDIA_CONTACTS.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-400">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <span>{MEDIA_CONTACTS.hours}</span>
                  </div>
                  <div className="flex items-start gap-2 text-gray-400 pt-1">
                    <Building2 className="w-4 h-4 text-gray-500 shrink-0 mt-0.5" />
                    <span>{MEDIA_CONTACTS.address}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Interactive Media Inquiry Form */}
            <div className="lg:col-span-7 bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-2">Submit Press Inquiry or Interview Request</h3>
              <p className="text-xs text-gray-500 mb-6">
                All media inquiries with verified press credentials receive an initial acknowledgement within 4 business hours.
              </p>

              {formSubmitted ? (
                <div className="p-8 text-center bg-green-50 rounded-xl border border-green-200 space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto" />
                  <h4 className="text-base font-bold text-green-900">Inquiry Received</h4>
                  <p className="text-xs text-green-800 max-w-md mx-auto leading-relaxed">
                    Thank you, {formData.journalistName || "colleague"}. Your media query regarding{" "}
                    <strong>{formData.topic}</strong> for <em>{formData.mediaOutlet || "your outlet"}</em> has
                    been routed directly to our spokesperson. We will respond promptly.
                  </p>
                  <button
                    onClick={() => {
                      setFormSubmitted(false);
                      setFormData({
                        journalistName: "",
                        mediaOutlet: "",
                        email: "",
                        phone: "",
                        topic: "Editorial Interview / Statement",
                        deadline: "",
                        queryDetails: ""
                      });
                    }}
                    className="mt-4 px-4 py-2 rounded-lg bg-green-700 text-white text-xs font-bold hover:bg-green-800"
                  >
                    Send Another Request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Journalist / Reporter Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.journalistName}
                        onChange={(e) => setFormData({ ...formData, journalistName: e.target.value })}
                        placeholder="e.g. Priyadarshini Rao"
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 text-xs focus:ring-2 focus:ring-red-500 focus:border-red-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Media Outlet / Publication *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.mediaOutlet}
                        onChange={(e) => setFormData({ ...formData, mediaOutlet: e.target.value })}
                        placeholder="e.g. The Hindu / Economic Times / Solar Today"
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 text-xs focus:ring-2 focus:ring-red-500 focus:border-red-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Official Editorial Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="journalist@publication.com"
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 text-xs focus:ring-2 focus:ring-red-500 focus:border-red-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Contact Phone / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 text-xs focus:ring-2 focus:ring-red-500 focus:border-red-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Inquiry Nature
                      </label>
                      <select
                        value={formData.topic}
                        onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 text-xs focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white"
                      >
                        <option>Executive Interview (MD / CTO)</option>
                        <option>Official Company Statement</option>
                        <option>Nelamangala Factory Visit Accreditation</option>
                        <option>Technical Battery Data / Solar Research</option>
                        <option>CPCB EPR &amp; Sustainability Fact-Check</option>
                        <option>Image / Video B-Roll Permissions</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Filing Deadline / Date Needed
                      </label>
                      <input
                        type="text"
                        value={formData.deadline}
                        onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                        placeholder="e.g. Today 5:00 PM IST or Oct 22"
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 text-xs focus:ring-2 focus:ring-red-500 focus:border-red-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Query Details / Story Angle *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={formData.queryDetails}
                      onChange={(e) => setFormData({ ...formData, queryDetails: e.target.value })}
                      placeholder="Please specify your publication's story angle, questions for leadership, or particular factory lines to inspect..."
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 text-xs focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-lg bg-heltron-red hover:bg-red-700 text-white font-bold text-xs transition-all shadow-md shadow-red-900/20"
                  >
                    Submit Media Query to Spokesperson
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Press Release Details Modal */}
      {activeRelease && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-sm z-10">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-red-100 text-heltron-red">
                  {activeRelease.category}
                </span>
                <span className="text-xs text-gray-500">
                  {activeRelease.date} • {activeRelease.location}
                </span>
              </div>
              <button
                onClick={() => setActiveRelease(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-snug">
                {activeRelease.title}
              </h2>

              <div className="rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
                <img
                  src={activeRelease.image}
                  alt={activeRelease.title}
                  className="w-full h-64 object-cover"
                />
                <div className="p-3 text-[11px] text-gray-500 bg-gray-50 border-t border-gray-200">
                  {activeRelease.imageCaption}
                </div>
              </div>

              <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
                {activeRelease.body.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              {activeRelease.keyHighlights && (
                <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-5">
                  <h4 className="text-xs font-bold text-blue-900 uppercase tracking-wider mb-2">
                    Official Press Highlights
                  </h4>
                  <ul className="space-y-1.5 text-xs text-blue-950">
                    {activeRelease.keyHighlights.map((hl, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeRelease.quote && (
                <blockquote className="border-l-4 border-heltron-red pl-4 py-2 bg-red-50/50 rounded-r-lg">
                  <p className="italic text-sm text-gray-800">"{activeRelease.quote.text}"</p>
                  <footer className="text-xs font-bold text-gray-900 mt-2">
                    — {activeRelease.quote.speaker},{" "}
                    <span className="font-normal text-gray-600">{activeRelease.quote.title}</span>
                  </footer>
                </blockquote>
              )}

              <div className="pt-6 border-t border-gray-200 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div>
                  <span className="font-bold text-gray-800">Media Inquiries: </span>
                  <a href={`mailto:${MEDIA_CONTACTS.generalEmail}`} className="text-heltron-red hover:underline font-semibold">
                    {MEDIA_CONTACTS.generalEmail}
                  </a>
                  <span className="text-gray-400 mx-2">|</span>
                  <span>{MEDIA_CONTACTS.phone}</span>
                </div>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Release
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
