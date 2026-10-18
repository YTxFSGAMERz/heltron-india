"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  FileText,
  Database,
  UserCheck,
  AlertCircle,
  Clock,
  Building2,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  ChevronRight,
  Printer,
  ExternalLink,
  Server,
  RefreshCw,
  Scale,
  Eye,
  Check,
  Copy
} from "lucide-react";

export default function PrivacyPolicyPage() {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [activeSection, setActiveSection] = useState("preamble");

  const handleCopyEmail = (email: string) => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const sections = [
    { id: "preamble", label: "1. Regulatory Framework & Preamble" },
    { id: "categories", label: "2. Categories of Data Collected" },
    { id: "legal-basis", label: "3. Legal Basis & Consent Architecture" },
    { id: "security", label: "4. Data Security & Storage Standards" },
    { id: "retention", label: "5. Data Retention & Erasure Protocols" },
    { id: "rights", label: "6. Rights of Data Principals" },
    { id: "telemetry", label: "7. Battery & IoT Telemetry Governance" },
    { id: "grievance", label: "8. Statutory Grievance Redressal Officer" },
  ];

  return (
    <div className="bg-[#F8F9FA] min-h-screen text-gray-800">
      {/* Top Banner & Breadcrumb */}
      <div className="bg-[#0B1B3D] text-white border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center space-x-2 text-gray-300">
              <Link href="/" className="hover:text-white transition">Home</Link>
              <span>/</span>
              <span className="text-gray-400">Legal & Governance</span>
              <span>/</span>
              <span className="text-red-400 font-semibold">Privacy Policy</span>
            </div>
            <div className="flex items-center gap-4 text-gray-300">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/30 text-emerald-300 font-medium text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> DPDP Act 2023 Compliant
              </span>
              <span className="text-gray-400">Version 4.2 (2026 Edition)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Header */}
      <section className="bg-gradient-to-b from-[#0B1B3D] via-[#10244F] to-[#162D63] text-white py-12 lg:py-16 border-b border-blue-900/40 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#DF041A_1px,transparent_1px)] [background-size:24px_24px] opacity-10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-red-600/20 border border-red-500/30 text-red-300 text-xs font-semibold mb-4 tracking-wide uppercase">
              <Scale className="w-3.5 h-3.5" /> Corporate Governance & Data Trust
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white mb-4">
              Privacy Policy & <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-amber-300">Data Governance</span>
            </h1>
            <p className="text-base sm:text-lg text-gray-300 leading-relaxed">
              Official statutory statement of Heltron Batteries India Pvt. Ltd. governing data fiduciary obligations, personal data collection, consent architecture, cloud security standards, and consumer rights under India&apos;s digital regulatory statutes.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-gray-300">
              <span className="bg-white/10 px-3 py-1.5 rounded-md backdrop-blur-sm border border-white/10">
                <strong>Effective Date:</strong> January 1, 2026
              </span>
              <span className="bg-white/10 px-3 py-1.5 rounded-md backdrop-blur-sm border border-white/10">
                <strong>Board Ratified:</strong> October 2026
              </span>
              <span className="bg-white/10 px-3 py-1.5 rounded-md backdrop-blur-sm border border-white/10">
                <strong>Fiduciary:</strong> Heltron Batteries India Pvt. Ltd.
              </span>
              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-3.5 py-1.5 rounded-md transition font-medium cursor-pointer shadow-xs"
              >
                <Printer className="w-3.5 h-3.5" /> Print Policy
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Cross-Navigation Bar for Legal Suite */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-1 sm:space-x-4 overflow-x-auto py-2.5 text-xs sm:text-sm font-medium scrollbar-none">
            <Link
              href="/privacy-policy"
              className="px-3.5 py-1.5 rounded-lg bg-red-50 text-heltron-red border border-red-200 font-bold whitespace-nowrap shadow-2xs"
            >
              Privacy Policy & DPDP
            </Link>
            <Link
              href="/terms-and-conditions"
              className="px-3.5 py-1.5 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 whitespace-nowrap transition"
            >
              Terms & Conditions of Sale
            </Link>
            <Link
              href="/cancellation-and-returns"
              className="px-3.5 py-1.5 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 whitespace-nowrap transition"
            >
              Cancellation, Returns & HazMat
            </Link>
            <Link
              href="/support"
              className="px-3.5 py-1.5 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 whitespace-nowrap transition"
            >
              Warranty & Customer Care
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Sticky Section Navigation */}
          <aside className="lg:col-span-4 sticky top-16 hidden lg:block">
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-4">
              <div className="border-b border-gray-100 pb-3">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Document Index</span>
                <h2 className="text-sm font-bold text-gray-900 mt-0.5">Policy Clauses</h2>
              </div>
              <nav className="space-y-1">
                {sections.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    onClick={() => setActiveSection(sec.id)}
                    className={`block px-3 py-2 text-xs rounded-lg transition-colors ${
                      activeSection === sec.id
                        ? "bg-red-50 text-heltron-red font-semibold border-l-3 border-heltron-red"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    {sec.label}
                  </a>
                ))}
              </nav>

              {/* Quick Contact Card in Sidebar */}
              <div className="mt-6 pt-4 border-t border-gray-100 bg-gray-50 rounded-lg p-3 text-xs text-gray-600 space-y-2">
                <div className="font-semibold text-gray-900 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-heltron-red" />
                  Statutory Grievance Officer
                </div>
                <p className="text-[11px] text-gray-500">Mr. S. Raghavan (Chief Legal & Compliance Officer)</p>
                <div className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded border border-gray-200 text-[11px]">
                  <span className="truncate">grievance@heltronindia.com</span>
                  <button
                    onClick={() => handleCopyEmail("grievance@heltronindia.com")}
                    className="text-heltron-red hover:text-red-700 ml-2"
                    title="Copy Email"
                  >
                    {copiedEmail ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          </aside>

          {/* Right Column: Full Statutory Text */}
          <main className="lg:col-span-8 space-y-10">

            {/* Preamble & Regulatory Framework */}
            <section id="preamble" className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-xs scroll-mt-20">
              <div className="flex items-center gap-2 text-xs font-bold text-heltron-red uppercase tracking-wider mb-2">
                <Scale className="w-4 h-4" /> Section 1
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                Regulatory Framework & Preamble
              </h2>
              
              <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg mb-6 text-xs text-amber-900 leading-relaxed">
                <strong>Statutory Compliance Declaration:</strong> Heltron Batteries India Pvt. Ltd. (&quot;Heltron&quot;, &quot;Company&quot;, &quot;We&quot;, &quot;Us&quot;, &quot;Data Fiduciary&quot;) operates in full compliance with India&apos;s <strong>Digital Personal Data Protection Act 2023 (DPDP Act 2023)</strong>, the <strong>Information Technology Act 2000</strong> (including the Information Technology Reasonable Security Practices and Procedures and Sensitive Personal Data or Information Rules, 2011), and the Battery Waste Management Rules 2022 (BWMR 2022).
              </div>

              <div className="prose prose-sm text-gray-700 leading-relaxed space-y-3">
                <p>
                  This Privacy Policy applies to all individuals accessing our official portal (<code>heltronindia.com</code>), purchasing heavy-duty inverter or solar tubular batteries, executing pincode serviceability inquiries, registering product warranty serial numbers, utilizing our battery exchange and load calculator utilities, or interacting with Heltron authorized field service technicians.
                </p>
                <p>
                  By browsing our digital platforms, engaging our commerce infrastructure, or registering your warranty, you acknowledge having read and unconditionally accepted the terms outlined herein. If you do not consent to our data processing practices, you must discontinue platform use and notify our Grievance Officer.
                </p>
              </div>
            </section>

            {/* Categories of Data Collected */}
            <section id="categories" className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-xs scroll-mt-20">
              <div className="flex items-center gap-2 text-xs font-bold text-heltron-red uppercase tracking-wider mb-2">
                <Database className="w-4 h-4" /> Section 2
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                Categories of Personal Data Collected
              </h2>
              <p className="text-sm text-gray-600 mb-6">
                Under the data minimization principle of the DPDP Act 2023, Heltron only collects data strictly necessary to manufacture, dispatch, service, and warrant electrochemical energy storage equipment.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-lg p-4 bg-gray-50/50">
                  <h3 className="font-semibold text-gray-900 text-sm mb-2 flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-blue-600" /> Order Shipping & Billing
                  </h3>
                  <ul className="text-xs text-gray-600 space-y-1.5 list-disc list-inside">
                    <li>Full legal name, billing address, and doorstep shipping destination.</li>
                    <li>Verified mobile phone number (used for delivery OTP verification and HazMat transit dispatch alerts).</li>
                    <li>Email address for electronic tax invoicing (GSTIN for B2B commercial entities).</li>
                    <li>Pincode serviceability verification logs to match regional hazardous goods logistics routes.</li>
                  </ul>
                </div>

                <div className="border border-gray-200 rounded-lg p-4 bg-gray-50/50">
                  <h3 className="font-semibold text-gray-900 text-sm mb-2 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" /> Warranty & Asset Tracking
                  </h3>
                  <ul className="text-xs text-gray-600 space-y-1.5 list-disc list-inside">
                    <li>Unique 14-digit battery serial numbers laser-etched onto the polypropylene container.</li>
                    <li>Date of purchase, authorized distributor/dealer invoice snapshot, and dealer code.</li>
                    <li>Electrolyte specific gravity readings and cell voltage benchmarks logged during commissioning.</li>
                    <li>Replacement and pro-rata warranty service records.</li>
                  </ul>
                </div>

                <div className="border border-gray-200 rounded-lg p-4 bg-gray-50/50">
                  <h3 className="font-semibold text-gray-900 text-sm mb-2 flex items-center gap-2">
                    <Server className="w-4 h-4 text-purple-600" /> Battery Health & Telemetry
                  </h3>
                  <ul className="text-xs text-gray-600 space-y-1.5 list-disc list-inside">
                    <li>Inverter load calculator inputs (appliance wattage, backup hours, grid outage profile).</li>
                    <li>IoT telemetry transmitted from Heltron ConnectX smart inverters (voltage trends, ambient temperature, depth of discharge cycles).</li>
                    <li>Fault code telemetry for automated doorstep technician dispatch.</li>
                  </ul>
                </div>

                <div className="border border-gray-200 rounded-lg p-4 bg-gray-50/50">
                  <h3 className="font-semibold text-gray-900 text-sm mb-2 flex items-center gap-2">
                    <Lock className="w-4 h-4 text-amber-600" /> Technical & Session Records
                  </h3>
                  <ul className="text-xs text-gray-600 space-y-1.5 list-disc list-inside">
                    <li>IP address, browser user-agent, operating system details.</li>
                    <li>Session identifiers stored in strictly functional HTTP cookies.</li>
                    <li>Fraud prevention and rate-limiting telemetry on checkout endpoints.</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Legal Basis & Consent Architecture */}
            <section id="legal-basis" className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-xs scroll-mt-20">
              <div className="flex items-center gap-2 text-xs font-bold text-heltron-red uppercase tracking-wider mb-2">
                <FileText className="w-4 h-4" /> Section 3
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                Legal Basis for Processing & Consent Architecture
              </h2>
              
              <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
                <p>
                  In compliance with Chapter II of the <strong>DPDP Act 2023</strong>, Heltron processes your personal data exclusively under legitimate, lawful grounds:
                </p>

                <div className="space-y-3">
                  <div className="p-3.5 bg-gray-50 rounded-lg border border-gray-200">
                    <strong className="text-gray-900">A. Unambiguous, Informed Consent:</strong>
                    <p className="text-xs text-gray-600 mt-1">
                      Obtained during checkout, warranty registration, and support inquiries. Consent is separate from other terms, accompanied by a clear notice in accessible language detailing the exact scope of data collected.
                    </p>
                  </div>

                  <div className="p-3.5 bg-gray-50 rounded-lg border border-gray-200">
                    <strong className="text-gray-900">B. Contractual Performance:</strong>
                    <p className="text-xs text-gray-600 mt-1">
                      Processing is necessary to fulfill orders of lead-acid batteries, generate GST e-way bills for road transport, deliver goods to your designated pincode, and honor multi-year warranty replacement contracts.
                    </p>
                  </div>

                  <div className="p-3.5 bg-gray-50 rounded-lg border border-gray-200">
                    <strong className="text-gray-900">C. Statutory Compliance:</strong>
                    <p className="text-xs text-gray-600 mt-1">
                      Obligations under the Central Goods and Services Tax Act 2017, the Battery Waste Management Rules 2022 (Extended Producer Responsibility - EPR reporting to Central Pollution Control Board), and consumer protection mandates.
                    </p>
                  </div>
                </div>

                <p className="text-xs text-gray-500 italic mt-2">
                  You retain the right to withdraw consent at any time by contacting our compliance division at <code>connect@heltronindia.com</code>. Such withdrawal will not affect processing performed prior to the withdrawal, but may impair our ability to provide active warranty tracking or doorstep service.
                </p>
              </div>
            </section>

            {/* Data Security & Cloud Storage Standards */}
            <section id="security" className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-xs scroll-mt-20">
              <div className="flex items-center gap-2 text-xs font-bold text-heltron-red uppercase tracking-wider mb-2">
                <Lock className="w-4 h-4" /> Section 4
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                Data Security & Cloud Storage Standards
              </h2>
              
              <p className="text-sm text-gray-700 leading-relaxed mb-6">
                Heltron implements defense-in-depth organizational and technical security measures conforming to ISO/IEC 27001 standards and Section 8(5) of the DPDP Act 2023 to safeguard personal and commercial records against unauthorized access, loss, or leakage.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg bg-blue-50/60 border border-blue-200 text-center">
                  <Lock className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                  <h3 className="font-bold text-gray-900 text-xs mb-1">AES-256 Storage</h3>
                  <p className="text-[11px] text-gray-600">All databases, customer registries, and warranty archives encrypted at rest using military-grade AES-256 cryptographic standards.</p>
                </div>

                <div className="p-4 rounded-lg bg-emerald-50/60 border border-emerald-200 text-center">
                  <ShieldCheck className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
                  <h3 className="font-bold text-gray-900 text-xs mb-1">TLS 1.3 Transit</h3>
                  <p className="text-[11px] text-gray-600">End-to-end transport layer encryption enforced across all API endpoints, checkout flows, and telemetry ingress tunnels.</p>
                </div>

                <div className="p-4 rounded-lg bg-purple-50/60 border border-purple-200 text-center">
                  <Building2 className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                  <h3 className="font-bold text-gray-900 text-xs mb-1">Indian Data Residency</h3>
                  <p className="text-[11px] text-gray-600">All customer and warranty datasets reside strictly within MeitY-empaneled Tier-IV data centers located in Bengaluru and Mumbai, India.</p>
                </div>
              </div>
            </section>

            {/* Data Retention & Erasure Protocols */}
            <section id="retention" className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-xs scroll-mt-20">
              <div className="flex items-center gap-2 text-xs font-bold text-heltron-red uppercase tracking-wider mb-2">
                <Clock className="w-4 h-4" /> Section 5
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                Data Retention & Erasure Protocols
              </h2>

              <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
                <p>
                  In strict alignment with the purpose limitation requirements of the DPDP Act 2023, Heltron enforces a clear statutory <strong>Data Retention</strong> schedule:
                </p>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-gray-100 border-b border-gray-200 text-gray-800">
                        <th className="py-2.5 px-3 font-semibold">Record Category</th>
                        <th className="py-2.5 px-3 font-semibold">Retention Period</th>
                        <th className="py-2.5 px-3 font-semibold">Statutory Justification</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      <tr>
                        <td className="py-2.5 px-3 font-medium text-gray-900">Order & Tax Invoices</td>
                        <td className="py-2.5 px-3">8 Years from fiscal year end</td>
                        <td className="py-2.5 px-3 text-gray-500">Section 36 of CGST Act 2017 & Indian Income Tax Act</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-3 font-medium text-gray-900">Warranty Serial Number Records</td>
                        <td className="py-2.5 px-3">Active Warranty Period + 3 Years</td>
                        <td className="py-2.5 px-3 text-gray-500">Consumer Protection Act 2019 & Limitation Act 1963</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-3 font-medium text-gray-900">EPR & Battery Scrap Serial Logs</td>
                        <td className="py-2.5 px-3">5 Years post recycling</td>
                        <td className="py-2.5 px-3 text-gray-500">CPCB Battery Waste Management Rules 2022</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-3 font-medium text-gray-900">Temporary Cart & Pincode Inquiries</td>
                        <td className="py-2.5 px-3">180 Days from inquiry</td>
                        <td className="py-2.5 px-3 text-gray-500">IT (Intermediary Guidelines & Digital Media Ethics) Rules</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <p className="text-xs text-gray-600 mt-3">
                  Upon expiration of the designated retention schedule or valid execution of an erasure request, records are either cryptographically overwritten via DoD 5220.22-M sanitization standards or irrevocably anonymized for aggregate statistical modeling.
                </p>
              </div>
            </section>

            {/* Rights of Data Principals */}
            <section id="rights" className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-xs scroll-mt-20">
              <div className="flex items-center gap-2 text-xs font-bold text-heltron-red uppercase tracking-wider mb-2">
                <UserCheck className="w-4 h-4" /> Section 6
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                Rights of Data Principals (Indian Residents)
              </h2>

              <p className="text-sm text-gray-700 leading-relaxed mb-4">
                Under Chapter III of the Digital Personal Data Protection Act 2023, you as a Data Principal hold specific statutory rights:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="font-bold text-gray-900 flex items-center gap-1.5 mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-600" /> Right to Access & Summary
                  </div>
                  <p className="text-gray-600">Request a transparent summary of personal data being processed, processing activities, and identities of authorized logistics partners.</p>
                </div>

                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="font-bold text-gray-900 flex items-center gap-1.5 mb-1">
                    <RefreshCw className="w-3.5 h-3.5 text-blue-600" /> Right to Correction & Erasure
                  </div>
                  <p className="text-gray-600">Correct inaccurate personal data, complete incomplete entries, or request permanent deletion where statutory retention has ended.</p>
                </div>

                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="font-bold text-gray-900 flex items-center gap-1.5 mb-1">
                    <UserCheck className="w-3.5 h-3.5 text-purple-600" /> Right of Grievance Redressal
                  </div>
                  <p className="text-gray-600">Expeditious redressal of queries by our statutory Grievance Officer before approaching the Data Protection Board of India.</p>
                </div>

                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="font-bold text-gray-900 flex items-center gap-1.5 mb-1">
                    <FileText className="w-3.5 h-3.5 text-amber-600" /> Right to Nominate
                  </div>
                  <p className="text-gray-600">Nominate any individual who, in the event of death or incapacity, shall exercise your rights as a Data Principal.</p>
                </div>
              </div>
            </section>

            {/* Battery & IoT Telemetry Governance */}
            <section id="telemetry" className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-xs scroll-mt-20">
              <div className="flex items-center gap-2 text-xs font-bold text-heltron-red uppercase tracking-wider mb-2">
                <Server className="w-4 h-4" /> Section 7
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                Battery & IoT Telemetry Governance
              </h2>

              <div className="space-y-3 text-sm text-gray-700 leading-relaxed">
                <p>
                  To optimize battery lifespan, prevent premature sulfation, and warn users of improper float voltage or deep-discharge thermal events, Heltron smart inverters transmit diagnostic telemetry.
                </p>
                <p className="text-xs text-gray-600">
                  All telemetry packets are pseudonymized, linked strictly to the battery hardware MAC address/serial identifier, and segregated from personal identification databases. Telemetry is never commercialized, leased, or transmitted to advertising intermediaries.
                </p>
              </div>
            </section>

            {/* Statutory Grievance Redressal Officer */}
            <section id="grievance" className="bg-white rounded-xl border-2 border-red-100 p-6 sm:p-8 shadow-sm scroll-mt-20 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-bl-full pointer-events-none"></div>

              <div className="flex items-center gap-2 text-xs font-bold text-heltron-red uppercase tracking-wider mb-2">
                <ShieldCheck className="w-4 h-4" /> Section 8 · Statutory Mandate
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
                Statutory Grievance Redressal Officer
              </h2>
              <p className="text-xs text-gray-600 mb-6">
                Pursuant to Section 8(11) of the Digital Personal Data Protection Act 2023 and Rule 5(9) of the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules 2021, the designated <strong>Grievance Officer</strong> for Heltron is:
              </p>

              <div className="bg-gray-50 rounded-xl p-5 border border-gray-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-200 gap-2">
                  <div>
                    <h3 className="text-base font-bold text-gray-900">Mr. S. Raghavan</h3>
                    <p className="text-xs text-heltron-red font-medium">Chief Legal & Compliance Officer | Data Protection Officer</p>
                    <p className="text-xs text-gray-500">Heltron Batteries India Pvt. Ltd.</p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-800 text-[11px] font-semibold rounded-full self-start sm:self-center">
                    Authorized Redressal Authority
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-gray-500 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-gray-900">Registered Office:</strong>
                      <p className="text-gray-600 mt-0.5">
                        Heltron Batteries India Pvt. Ltd.<br />
                        No. 82, 10th Main, JP Nagar 2nd Phase,<br />
                        Bengaluru, Karnataka - 560078, India.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-500 shrink-0" />
                      <div>
                        <strong className="text-gray-900">Grievance Escalations:</strong>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <a href="mailto:grievance@heltronindia.com" className="text-heltron-red hover:underline font-mono text-xs">
                            grievance@heltronindia.com
                          </a>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-500 shrink-0" />
                      <div>
                        <strong className="text-gray-900">General Consumer Queries:</strong>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <a href="mailto:connect@heltronindia.com" className="text-blue-700 hover:underline font-mono text-xs">
                            connect@heltronindia.com
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-200 flex flex-wrap items-center justify-between text-xs text-gray-600 gap-2">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-emerald-600" />
                    <span><strong>Statutory SLA:</strong> Acknowledgment within <strong>24 hours</strong>; resolution within <strong>15 working days</strong>.</span>
                  </div>
                  <div className="text-[11px] text-gray-500">
                    CIN: U31400KA2020PTC138942
                  </div>
                </div>
              </div>

              {/* Data Protection Board Note */}
              <div className="mt-4 p-3 bg-red-50/50 rounded-lg text-xs text-gray-600 border border-red-100 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-heltron-red shrink-0 mt-0.5" />
                <span>
                  If you are unsatisfied with the resolution provided by our Grievance Officer within 15 working days, you possess the statutory right to escalate your grievance to the <strong>Data Protection Board of India</strong> in the prescribed format under the DPDP Act 2023.
                </span>
              </div>
            </section>

          </main>
        </div>
      </div>
    </div>
  );
}
