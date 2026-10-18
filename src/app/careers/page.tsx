"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Briefcase,
  MapPin,
  Clock,
  IndianRupee,
  Search,
  Filter,
  CheckCircle2,
  Award,
  ShieldCheck,
  Users,
  GraduationCap,
  HeartPulse,
  Bus,
  Coffee,
  Sparkles,
  ChevronRight,
  X,
  UploadCloud,
  FileText,
  Mail,
  Building2,
  ArrowRight,
  Check,
  AlertCircle,
  Calendar,
  Zap,
  Phone,
  Linkedin,
  FileCheck2,
  Copy
} from "lucide-react";
import { JOB_OPENINGS, JobPosition } from "@/data/jobs";

export default function CareersPage() {
  // State for search and filtering
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("All");

  // State for modal
  const [activeModalJob, setActiveModalJob] = useState<JobPosition | null>(null);
  const [modalMode, setModalMode] = useState<"details" | "apply">("apply");
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);
  const [applicationTicketId, setApplicationTicketId] = useState("");
  const [copiedTicket, setCopiedTicket] = useState(false);

  // Application form fields
  const [candidateForm, setCandidateForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    currentCompany: "",
    experience: "3-5 years",
    noticePeriod: "30 Days",
    linkedinUrl: "",
    coverNote: "",
    resumeFileName: ""
  });
  const [isUploading, setIsUploading] = useState(false);

  // Spontaneous General Application State
  const [spontaneousEmail, setSpontaneousEmail] = useState("");
  const [spontaneousRole, setSpontaneousRole] = useState("");
  const [spontaneousSuccess, setSpontaneousSuccess] = useState(false);

  // Departments list for filter buttons
  const departments = useMemo(() => {
    return [
      "All",
      "R&D & Engineering",
      "Plant Operations",
      "Solar EPC",
      "Channel Sales",
      "HeltronCare"
    ];
  }, []);

  // Filtered jobs list
  const filteredJobs = useMemo(() => {
    return JOB_OPENINGS.filter((job) => {
      const matchesDept =
        selectedDepartment === "All" || job.department === selectedDepartment;
      const matchesSearch =
        searchTerm.trim() === "" ||
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.requirements.some((r) =>
          r.toLowerCase().includes(searchTerm.toLowerCase())
        );
      return matchesDept && matchesSearch;
    });
  }, [searchTerm, selectedDepartment]);

  // Handle open modal
  const handleOpenJob = (job: JobPosition, mode: "details" | "apply") => {
    setActiveModalJob(job);
    setModalMode(mode);
    setApplicationSubmitted(false);
    setCandidateForm({
      fullName: "",
      email: "",
      phone: "",
      currentCompany: "",
      experience: job.experience || "3-5 years",
      noticePeriod: "30 Days",
      linkedinUrl: "",
      coverNote: "",
      resumeFileName: ""
    });
  };

  // Close modal
  const handleCloseModal = () => {
    setActiveModalJob(null);
    setApplicationSubmitted(false);
    setCopiedTicket(false);
  };

  // Handle fake file upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      setTimeout(() => {
        setCandidateForm((prev) => ({
          ...prev,
          resumeFileName: file.name
        }));
        setIsUploading(false);
      }, 500);
    }
  };

  // Submit Job Application
  const handleSubmitApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateForm.fullName || !candidateForm.email || !candidateForm.phone) {
      alert("Please fill in all required contact fields.");
      return;
    }
    const randomTicket = `HLT-APP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    setApplicationTicketId(randomTicket);
    setApplicationSubmitted(true);
  };

  // Copy Ticket ID
  const handleCopyTicket = () => {
    navigator.clipboard.writeText(applicationTicketId);
    setCopiedTicket(true);
    setTimeout(() => setCopiedTicket(false), 2000);
  };

  // Handle Spontaneous Application submit
  const handleSpontaneousSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!spontaneousEmail) return;
    setSpontaneousSuccess(true);
    setTimeout(() => {
      setSpontaneousEmail("");
      setSpontaneousRole("");
      setSpontaneousSuccess(false);
    }, 5000);
  };

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-[#0B1B3D] to-slate-900 text-white pt-16 pb-24 border-b border-slate-800">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#DF041A_1px,transparent_1px)] [background-size:24px_24px]"></div>
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-[#DF041A]/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#DF041A]/20 text-red-300 border border-[#DF041A]/40 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Careers @ Heltron India
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-gray-200 border border-white/10">
              <MapPin className="w-3.5 h-3.5 text-red-400" />
              Nelamangala &bull; JP Nagar Bengaluru
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
                Power India&apos;s Clean Energy <br className="hidden sm:inline" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-rose-400 to-amber-300">
                  Future with Us
                </span>
              </h1>
              <p className="text-lg sm:text-xl text-gray-300 leading-relaxed max-w-2xl">
                Join our visionary team across the high-tech{" "}
                <strong className="text-white font-semibold">Nelamangala manufacturing complex</strong> and the{" "}
                <strong className="text-white font-semibold">JP Nagar corporate headquarters</strong>. From advanced{" "}
                <span className="text-red-400 font-medium">Electrochemical R&amp;D</span> and automated Hadi spine casting
                to megawatt-scale solar microgrids, build engineering solutions that empower millions of homes and businesses.
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                <a
                  href="#open-roles"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#DF041A] hover:bg-[#C00316] text-white font-semibold text-sm transition-all shadow-lg shadow-red-900/30 group"
                >
                  <Briefcase className="w-4 h-4" />
                  View Open Positions
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </a>
                <a
                  href="#culture"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold text-sm border border-white/20 transition-all backdrop-blur-sm"
                >
                  <Users className="w-4 h-4 text-gray-300" />
                  Life @ Heltron Culture
                </a>
              </div>
            </div>

            {/* Quick Metrics / Stats Grid */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 hover:border-red-500/40 transition-colors">
                <div className="text-2xl sm:text-3xl font-extrabold text-white mb-1">18+ Years</div>
                <div className="text-xs uppercase tracking-wider text-red-300 font-semibold mb-2">Heritage</div>
                <p className="text-xs text-gray-300">18+ Years of Innovation in power backup &amp; electrochemical chemistry.</p>
              </div>

              <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 hover:border-red-500/40 transition-colors">
                <div className="text-2xl sm:text-3xl font-extrabold text-white mb-1">850+</div>
                <div className="text-xs uppercase tracking-wider text-amber-300 font-semibold mb-2">Workforce</div>
                <p className="text-xs text-gray-300">850+ Team Members pioneering green industrial transformation.</p>
              </div>

              <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 hover:border-red-500/40 transition-colors">
                <div className="text-2xl sm:text-3xl font-extrabold text-white mb-1">42%</div>
                <div className="text-xs uppercase tracking-wider text-emerald-300 font-semibold mb-2">Gender Diversity</div>
                <p className="text-xs text-gray-300">42% Women in Precision Assembly &amp; automated cell verification lines.</p>
              </div>

              <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 hover:border-red-500/40 transition-colors">
                <div className="text-2xl sm:text-3xl font-extrabold text-white mb-1">0 LTI</div>
                <div className="text-xs uppercase tracking-wider text-sky-300 font-semibold mb-2">Zero-Accident</div>
                <p className="text-xs text-gray-300">Zero-Accident Safety Record maintained with strict German robotic protocols.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SECTION 1: LIFE @ HELTRON & WORKPLACE CULTURE */}
      <section id="culture" className="py-20 bg-slate-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold bg-red-100 text-[#DF041A] uppercase tracking-wider mb-3">
              <Award className="w-4 h-4" />
              Workplace Culture &amp; Values
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
              Life @ Heltron: Where Engineering Precision Meets Human Purpose
            </h2>
            <p className="mt-4 text-base sm:text-lg text-gray-600">
              We foster an environment of technical rigor, psychological safety, and continuous professional development.
              Here is how we invest in every individual who walks through our doors.
            </p>
          </div>

          {/* 4 Pillars of Workplace Culture */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
            {/* Pillar 1 */}
            <div className="bg-white p-7 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md hover:border-red-300 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-red-50 text-[#DF041A] flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Safety &amp; Automation First</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                State-of-the-art German robotics, closed-loop negative pressure lead oxide ventilation, and 100% zero-lead ambient air
                filtration ensure international workplace hygiene and regular employee health screenings.
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="bg-white p-7 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#0048A8] flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Continuous Upskilling</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Comprehensive sponsorships for M.Tech &amp; executive diplomas, Six Sigma Green/Black belt certifications, and
                hands-on training workshops with European battery machinery specialists.
              </p>
            </div>

            {/* Pillar 3 */}
            <div className="bg-white p-7 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Diversity &amp; Inclusion</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Empowering engineering and managerial talent across all genders, backgrounds, and geographies. We are proud that
                42% of our precision assembly and quality inspection lines are helmed by women engineers.
              </p>
            </div>

            {/* Pillar 4 */}
            <div className="bg-white p-7 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md hover:border-amber-300 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <HeartPulse className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Holistic Wellness &amp; Perks</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Comprehensive cashless family medical coverage, subsidized employee provident fund contributions, annual performance
                incentives, and zero-interest emergency financial assistance loans.
              </p>
            </div>
          </div>

          {/* Plant & Campus Life Feature Banner */}
          <div className="bg-gradient-to-r from-slate-900 via-[#0B1B3D] to-slate-900 rounded-2xl p-8 sm:p-10 text-white shadow-xl relative overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-red-400 uppercase tracking-wider">
                  <Building2 className="w-4 h-4" />
                  Campus Infrastructure &bull; Nelamangala &amp; Bengaluru
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold">
                  Engineered for Everyday Comfort &amp; Productivity
                </h3>
                <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
                  Whether you are stationed at our state-of-the-art Nelamangala plant or our corporate HQ in JP Nagar, we ensure your
                  commute and daily work experience are seamless:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="flex items-center gap-2.5 text-sm text-gray-200">
                    <Bus className="w-4 h-4 text-red-400 shrink-0" />
                    <span>Free commuter shuttles (Majestic, Hebbal, Silk Board)</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-sm text-gray-200">
                    <Coffee className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Multi-cuisine subsidized nutritious cafeteria</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-sm text-gray-200">
                    <HeartPulse className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>On-site occupational health center &amp; paramedic</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-sm text-gray-200">
                    <Zap className="w-4 h-4 text-sky-400 shrink-0" />
                    <span>Free on-campus EV charging for all staff</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/15">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-red-300 mb-3">Our Core Promise</h4>
                <blockquote className="text-sm italic text-gray-200 leading-relaxed">
                  &ldquo;At Heltron, no engineer is just an employee number. Every single battery spine cast and solar circuit built here directly powers a farmer&apos;s irrigation pump, a hospital&apos;s ICU, or a family&apos;s peaceful night.&rdquo;
                </blockquote>
                <div className="mt-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center font-bold text-white text-sm">
                    HI
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Talent &amp; Culture Council</div>
                    <div className="text-xs text-gray-400">Heltron India Energy Technologies</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SECTION 2: EXPLORE OPEN ROLES */}
      <section id="open-roles" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-6 border-b border-gray-200 gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#0048A8] uppercase tracking-wider mb-2">
                <Briefcase className="w-3.5 h-3.5" />
                Current Vacancies
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
                Explore Open Roles
              </h2>
              <p className="mt-2 text-sm sm:text-base text-gray-600">
                Find your next career milestone in renewable energy, automotive power, and industrial robotics.
              </p>
            </div>
            <div className="text-sm font-semibold text-gray-500">
              Showing <span className="text-red-600 font-bold">{filteredJobs.length}</span> open positions
            </div>
          </div>

          {/* Filters & Search Toolbar */}
          <div className="space-y-4 mb-10">
            {/* Search Bar */}
            <div className="relative">
              <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by job title, skill (e.g. Hadi, Electrochemical, Solar, PLC), or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DF041A] focus:border-transparent transition-all"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Department Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider shrink-0 flex items-center gap-1 mr-1">
                <Filter className="w-3.5 h-3.5" /> Dept:
              </span>
              {departments.map((dept) => {
                const isActive = selectedDepartment === dept;
                return (
                  <button
                    key={dept}
                    onClick={() => setSelectedDepartment(dept)}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                      isActive
                        ? "bg-[#DF041A] text-white shadow-sm"
                        : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                    }`}
                  >
                    {dept}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Job Openings Grid */}
          {filteredJobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredJobs.map((job) => (
                <div
                  key={job.id}
                  className="flex flex-col justify-between bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-lg hover:border-red-400 transition-all group"
                >
                  <div>
                    {/* Header: Dept Badge & Type */}
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="inline-block px-2.5 py-1 rounded-md text-xs font-semibold bg-red-50 text-[#DF041A] border border-red-100">
                        {job.department}
                      </span>
                      <span className="text-xs font-medium text-gray-500 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-gray-400" />
                        {job.type}
                      </span>
                    </div>

                    {/* Job Title */}
                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-[#DF041A] transition-colors leading-snug mb-2">
                      {job.title}
                    </h3>

                    {/* Metadata tags */}
                    <div className="space-y-1.5 mb-4 text-xs text-gray-600">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span>{job.location}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span>Experience: {job.experience}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <IndianRupee className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="font-medium text-emerald-700">{job.salaryRange}</span>
                      </div>
                    </div>

                    {/* Description preview */}
                    <p className="text-xs text-gray-600 line-clamp-3 mb-4 leading-relaxed">
                      {job.description}
                    </p>

                    {/* Responsibilities highlight bullets */}
                    <div className="space-y-1 mb-5">
                      <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                        Key Responsibilities:
                      </span>
                      {job.responsibilities.slice(0, 2).map((resp, i) => (
                        <div key={i} className="flex items-start gap-1.5 text-xs text-gray-600">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{resp}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-4 border-t border-gray-100 flex items-center gap-2">
                    <button
                      onClick={() => handleOpenJob(job, "details")}
                      className="flex-1 px-3 py-2.5 rounded-lg text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-800 transition-colors text-center"
                    >
                      View Details &amp; Apply
                    </button>
                    <button
                      onClick={() => handleOpenJob(job, "apply")}
                      className="px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#DF041A] hover:bg-[#C00316] text-white transition-all shadow-sm shadow-red-900/20 whitespace-nowrap"
                    >
                      Apply Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-gray-50 border border-dashed border-gray-300 rounded-2xl p-12 text-center max-w-lg mx-auto">
              <AlertCircle className="w-10 h-10 text-gray-400 mx-auto mb-3" />
              <h3 className="text-base font-bold text-gray-900 mb-1">No Open Roles Found</h3>
              <p className="text-xs text-gray-500 mb-4">
                We couldn&apos;t find any position matching &quot;{searchTerm}&quot; in {selectedDepartment}.
              </p>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setSelectedDepartment("All");
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-red-600 text-white hover:bg-red-700"
              >
                Reset Search Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 4. SECTION 3 & 4: GENERAL TALENT POOL / SPONTANEOUS APPLICATION */}
      <section className="py-16 bg-gradient-to-b from-slate-50 to-gray-100 border-t border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl border border-gray-200 p-8 sm:p-10 shadow-sm text-center">
            <div className="w-14 h-14 bg-red-50 text-[#DF041A] rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Mail className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Don&apos;t see your specific role?
            </h3>
            <p className="text-sm text-gray-600 max-w-xl mx-auto mb-6 leading-relaxed">
              We are constantly welcoming passionate electrical engineers, battery chemists, plant supervisors, and sales leaders.
              Submit your profile to our talent pool or email us directly at{" "}
              <a
                href="mailto:careers@heltronindia.com"
                className="font-bold text-[#DF041A] hover:underline"
              >
                careers@heltronindia.com
              </a>
              .
            </p>

            {spontaneousSuccess ? (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl text-sm font-medium flex items-center justify-center gap-2 max-w-lg mx-auto">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                Thank you! Your profile has been added to our proactive talent network. Our HR team will reach out soon.
              </div>
            ) : (
              <form onSubmit={handleSpontaneousSubmit} className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto">
                <input
                  type="email"
                  required
                  placeholder="Enter your email address"
                  value={spontaneousEmail}
                  onChange={(e) => setSpontaneousEmail(e.target.value)}
                  className="flex-1 px-4 py-3 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DF041A]"
                />
                <input
                  type="text"
                  placeholder="Target Role / Domain"
                  value={spontaneousRole}
                  onChange={(e) => setSpontaneousRole(e.target.value)}
                  className="sm:w-44 px-4 py-3 text-sm bg-gray-50 border border-gray-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DF041A]"
                />
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-[#DF041A] hover:bg-[#C00316] text-white font-semibold text-sm transition-all shadow-sm shrink-0"
                >
                  Join Pool
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 5. INTERACTIVE JOB APPLICATION & DETAILS MODAL */}
      {activeModalJob && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto relative">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
              <div>
                <span className="text-xs font-bold text-[#DF041A] uppercase tracking-wider block">
                  {activeModalJob.department}
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 leading-tight">
                  {activeModalJob.title}
                </h3>
              </div>
              <button
                onClick={handleCloseModal}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-900 flex items-center justify-center transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              {applicationSubmitted ? (
                /* Ticket Confirmation View */
                <div className="py-6 text-center space-y-5">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <div>
                    <h4 className="text-2xl font-extrabold text-gray-900 mb-1">
                      Application Successfully Submitted!
                    </h4>
                    <p className="text-sm text-gray-600 max-w-md mx-auto">
                      Thank you for applying to <strong className="text-gray-800">{activeModalJob.title}</strong> at Heltron India.
                    </p>
                  </div>

                  {/* Application Ticket Badge */}
                  <div className="bg-slate-50 border-2 border-dashed border-red-200 rounded-xl p-5 max-w-md mx-auto text-left space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs uppercase font-bold tracking-wider text-gray-500">
                        Application Tracking ID
                      </span>
                      <button
                        onClick={handleCopyTicket}
                        className="inline-flex items-center gap-1 text-xs text-[#DF041A] font-semibold hover:underline"
                      >
                        {copiedTicket ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copy ID
                          </>
                        )}
                      </button>
                    </div>
                    <div className="text-xl font-mono font-bold text-gray-900 tracking-wide text-center py-1 bg-white rounded border border-gray-200">
                      {applicationTicketId}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 pt-2 border-t border-gray-200">
                      <div>
                        <span className="text-gray-400 block">Candidate:</span>
                        <strong className="text-gray-800">{candidateForm.fullName}</strong>
                      </div>
                      <div>
                        <span className="text-gray-400 block">Notice Period:</span>
                        <strong className="text-gray-800">{candidateForm.noticePeriod}</strong>
                      </div>
                      <div>
                        <span className="text-gray-400 block">Location:</span>
                        <span className="text-gray-800">{activeModalJob.location}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block">SLA Commitment:</span>
                        <span className="text-emerald-700 font-semibold">Review in 3 working days</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-xs text-blue-900 max-w-md mx-auto text-left leading-relaxed">
                    <strong>Next Steps:</strong> Our Talent Acquisition Team at JP Nagar Corporate Office will evaluate your credentials against the role requirements. If shortlisted, you will receive an invitation for an initial technical conversation within 3 working days.
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={handleCloseModal}
                      className="px-6 py-2.5 rounded-lg bg-gray-900 text-white font-semibold text-xs hover:bg-black transition-colors"
                    >
                      Done &amp; Return to Open Roles
                    </button>
                  </div>
                </div>
              ) : (
                /* Details or Application Form View */
                <div>
                  {/* Mode Selector Tabs */}
                  <div className="flex border-b border-gray-200 mb-6">
                    <button
                      onClick={() => setModalMode("apply")}
                      className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-all ${
                        modalMode === "apply"
                          ? "border-[#DF041A] text-[#DF041A]"
                          : "border-transparent text-gray-500 hover:text-gray-800"
                      }`}
                    >
                      Apply Now (Interactive Form)
                    </button>
                    <button
                      onClick={() => setModalMode("details")}
                      className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-all ${
                        modalMode === "details"
                          ? "border-[#DF041A] text-[#DF041A]"
                          : "border-transparent text-gray-500 hover:text-gray-800"
                      }`}
                    >
                      Job Specification &amp; Responsibilities
                    </button>
                  </div>

                  {modalMode === "details" ? (
                    /* Detailed Specifications */
                    <div className="space-y-6 text-sm text-gray-700">
                      <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                        <div>
                          <span className="text-gray-500 block">Location:</span>
                          <strong className="text-gray-900">{activeModalJob.location}</strong>
                        </div>
                        <div>
                          <span className="text-gray-500 block">Experience:</span>
                          <strong className="text-gray-900">{activeModalJob.experience}</strong>
                        </div>
                        <div>
                          <span className="text-gray-500 block">Compensation:</span>
                          <strong className="text-emerald-700">{activeModalJob.salaryRange}</strong>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-bold text-gray-900 mb-2">Role Overview</h4>
                        <p className="text-gray-600 leading-relaxed">{activeModalJob.description}</p>
                      </div>

                      <div>
                        <h4 className="font-bold text-gray-900 mb-2">Key Responsibilities</h4>
                        <ul className="space-y-2">
                          {activeModalJob.responsibilities.map((r, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{r}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-bold text-gray-900 mb-2">Candidate Requirements</h4>
                        <ul className="space-y-2">
                          {activeModalJob.requirements.map((req, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <Check className="w-4 h-4 text-[#DF041A] shrink-0 mt-0.5" />
                              <span>{req}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-4 border-t border-gray-200 flex justify-end">
                        <button
                          onClick={() => setModalMode("apply")}
                          className="px-6 py-2.5 rounded-lg bg-[#DF041A] hover:bg-[#C00316] text-white font-semibold text-xs transition-all shadow-md"
                        >
                          Proceed to Apply Now
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* Application Form */
                    <form onSubmit={handleSubmitApplication} className="space-y-4">
                      <div className="bg-red-50/70 border border-red-100 rounded-lg p-3 text-xs text-red-900">
                        Applying for: <strong className="text-red-950 font-bold">{activeModalJob.title}</strong> ({activeModalJob.department}) &bull; {activeModalJob.location}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Full Name <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Ramesh Kulkarni"
                            value={candidateForm.fullName}
                            onChange={(e) =>
                              setCandidateForm({ ...candidateForm, fullName: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 text-xs bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DF041A]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Email Address <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="email"
                            required
                            placeholder="ramesh.k@example.com"
                            value={candidateForm.email}
                            onChange={(e) =>
                              setCandidateForm({ ...candidateForm, email: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 text-xs bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DF041A]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Phone Number <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="tel"
                            required
                            placeholder="+91 98765 43210"
                            value={candidateForm.phone}
                            onChange={(e) =>
                              setCandidateForm({ ...candidateForm, phone: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 text-xs bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DF041A]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Current Organization / Role
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Exide Industries / Senior Chemist"
                            value={candidateForm.currentCompany}
                            onChange={(e) =>
                              setCandidateForm({ ...candidateForm, currentCompany: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 text-xs bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DF041A]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Total Years of Experience
                          </label>
                          <select
                            value={candidateForm.experience}
                            onChange={(e) =>
                              setCandidateForm({ ...candidateForm, experience: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 text-xs bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DF041A]"
                          >
                            <option value="1-2 years">1-2 years</option>
                            <option value="3-5 years">3-5 years</option>
                            <option value="5-8 years">5-8 years</option>
                            <option value="8+ years">8+ years</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Notice Period
                          </label>
                          <select
                            value={candidateForm.noticePeriod}
                            onChange={(e) =>
                              setCandidateForm({ ...candidateForm, noticePeriod: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 text-xs bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DF041A]"
                          >
                            <option value="Immediate">Immediate / Serving Notice</option>
                            <option value="15 Days">15 Days</option>
                            <option value="30 Days">30 Days</option>
                            <option value="60-90 Days">60-90 Days</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          LinkedIn Profile URL
                        </label>
                        <input
                          type="url"
                          placeholder="https://linkedin.com/in/username"
                          value={candidateForm.linkedinUrl}
                          onChange={(e) =>
                            setCandidateForm({ ...candidateForm, linkedinUrl: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 text-xs bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DF041A]"
                        />
                      </div>

                      {/* Resume Upload Box */}
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Upload Resume / CV (PDF, DOCX up to 5MB)
                        </label>
                        <div className="border-2 border-dashed border-gray-300 hover:border-red-400 rounded-xl p-4 text-center transition-colors relative cursor-pointer bg-gray-50">
                          <input
                            type="file"
                            accept=".pdf,.docx,.doc"
                            onChange={handleFileChange}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                          {isUploading ? (
                            <div className="text-xs text-gray-600 flex items-center justify-center gap-2">
                              <span className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></span>
                              Processing document...
                            </div>
                          ) : candidateForm.resumeFileName ? (
                            <div className="text-xs font-medium text-emerald-700 flex items-center justify-center gap-2">
                              <FileCheck2 className="w-4 h-4 text-emerald-600" />
                              Attached: <strong>{candidateForm.resumeFileName}</strong>
                              <span className="text-gray-400 text-[10px]">(Click to replace)</span>
                            </div>
                          ) : (
                            <div className="text-xs text-gray-500 flex flex-col items-center">
                              <UploadCloud className="w-6 h-6 text-gray-400 mb-1" />
                              <span>Click to browse or drag &amp; drop your resume</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Motivation / Cover Note */}
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Cover Note / Why Heltron?
                        </label>
                        <textarea
                          rows={3}
                          placeholder="Briefly explain your key strengths and what excites you about this role at Heltron..."
                          value={candidateForm.coverNote}
                          onChange={(e) =>
                            setCandidateForm({ ...candidateForm, coverNote: e.target.value })
                          }
                          className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DF041A]"
                        />
                      </div>

                      {/* Action buttons */}
                      <div className="pt-3 border-t border-gray-200 flex items-center justify-end gap-3">
                        <button
                          type="button"
                          onClick={handleCloseModal}
                          className="px-4 py-2 text-xs font-medium text-gray-600 hover:text-gray-900"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-6 py-2.5 rounded-lg bg-[#DF041A] hover:bg-[#C00316] text-white font-semibold text-xs transition-all shadow-md shadow-red-900/20"
                        >
                          Submit Application
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
