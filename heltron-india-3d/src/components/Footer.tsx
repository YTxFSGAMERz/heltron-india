import React from "react";
import Link from "next/link";
import { Instagram, Linkedin, Facebook, Youtube } from "./SocialIcons";
import { 
  Smartphone,
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  Lock,
  CheckCircle2,
  Building2,
  FileText
} from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#F5F6FA] text-[#1A202C] pt-12 pb-20 sm:pb-8 border-t border-gray-200 font-sans text-xs">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-10">
        
        {/* Top Categorized Highlight Row (Exact Luminous Structure) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-6 border-b border-gray-200">
          <div>
            <h4 className="font-bold text-sm text-gray-900 mb-2">Solar Solutions</h4>
            <div className="flex flex-wrap gap-6 text-gray-600">
              <Link href="/solar-solutions" className="hover:text-heltron-red hover:underline">
                Home Solar
              </Link>
              <Link href="/commercial-solutions" className="hover:text-heltron-red hover:underline">
                Business Solar
              </Link>
              <Link href="/solar-solutions" className="hover:text-heltron-red hover:underline">
                On-Grid &amp; Hybrid Kits
              </Link>
              <Link href="/blogs/pm-surya-ghar-subsidy-guide-2026" className="hover:text-heltron-red hover:underline">
                PM Surya Ghar Guide
              </Link>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-sm text-gray-900 mb-2">Energy Solutions</h4>
            <div className="flex flex-wrap gap-6 text-gray-600">
              <Link href="/inverters" className="hover:text-heltron-red hover:underline">
                Home Energy &amp; Inverters
              </Link>
              <Link href="/commercial-solutions" className="hover:text-heltron-red hover:underline">
                Commercial High-Capacity UPS
              </Link>
              <Link href="/e-ride" className="hover:text-heltron-red hover:underline">
                E-Ride Traction
              </Link>
            </div>
          </div>
        </div>

        {/* 6 Columns Directory (Exact Luminous Layout) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8 text-[11.5px] leading-relaxed">
          
          {/* Col 1: App Download & Helpline */}
          <div className="space-y-3">
            <h5 className="font-bold text-gray-900 text-xs">Heltron Connect App</h5>
            <p className="text-gray-500 text-[11px]">
              Monitor battery health and solar generation in real-time.
            </p>
            <div className="space-y-2 pt-1">
              <div className="bg-black text-white p-2 rounded-lg flex items-center gap-2 cursor-pointer hover:opacity-90">
                <Smartphone className="w-5 h-5 text-gray-300 shrink-0" />
                <div className="text-[10px]">
                  <div className="text-[8px] text-gray-400 uppercase">Download on</div>
                  <div className="font-bold">App Store</div>
                </div>
              </div>
              <div className="bg-black text-white p-2 rounded-lg flex items-center gap-2 cursor-pointer hover:opacity-90">
                <Smartphone className="w-5 h-5 text-gray-300 shrink-0" />
                <div className="text-[10px]">
                  <div className="text-[8px] text-gray-400 uppercase">Get it on</div>
                  <div className="font-bold">Google Play</div>
                </div>
              </div>
            </div>
            <div className="pt-2">
              <p className="text-[10px] text-gray-500 font-medium">Toll-Free 1800-HELTRON / Desk</p>
              <a href="tel:+917975319194" className="font-bold text-[#0052CC] hover:text-heltron-red text-xs block mt-0.5">
                +91 79753 19194
              </a>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-2">
            <h5 className="font-bold text-gray-900 text-xs mb-3">Quick Links</h5>
            <ul className="space-y-2 text-gray-600">
              <li><Link href="/media-room" className="hover:text-heltron-red hover:underline">Media Room</Link></li>
              <li><Link href="/careers" className="hover:text-heltron-red hover:underline">Careers</Link></li>
              <li><Link href="/careers" className="hover:text-heltron-red hover:underline">Life@Heltron</Link></li>
              <li><Link href="/become-a-partner" className="font-semibold text-[#0052CC] hover:underline">Become a Partner</Link></li>
              <li><Link href="/blogs" className="hover:text-heltron-red hover:underline">Knowledge Hub &amp; Blogs</Link></li>
              <li><Link href="/commercial-solutions" className="hover:text-heltron-red hover:underline">Commercial RFQ</Link></li>
            </ul>
          </div>

          {/* Col 3: About Us */}
          <div className="space-y-2">
            <h5 className="font-bold text-gray-900 text-xs mb-3">About Us</h5>
            <ul className="space-y-2 text-gray-600">
              <li><Link href="/about-us" className="hover:text-heltron-red hover:underline">Our Story</Link></li>
              <li><Link href="/about-us#manufacturing" className="hover:text-heltron-red hover:underline">Nelamangala Plant</Link></li>
              <li><Link href="/sustainability-and-epr" className="hover:text-heltron-red hover:underline">CSR &amp; Sustainability</Link></li>
              <li><Link href="/about-us#governance" className="hover:text-heltron-red hover:underline">Corporate Governance</Link></li>
              <li><Link href="/about-us#certifications" className="hover:text-heltron-red hover:underline">Statutory Accreditations</Link></li>
            </ul>
          </div>

          {/* Col 4: Support */}
          <div className="space-y-2">
            <h5 className="font-bold text-gray-900 text-xs mb-3">Support</h5>
            <ul className="space-y-2 text-gray-600">
              <li><Link href="/support" className="hover:text-heltron-red hover:underline">Help &amp; Support</Link></li>
              <li><Link href="/support?tab=warranty" className="hover:text-heltron-red hover:underline">Register Warranty</Link></li>
              <li><Link href="/support?tab=service" className="hover:text-heltron-red hover:underline">Book a Technician</Link></li>
              <li><Link href="/store-locator" className="hover:text-heltron-red hover:underline">Service Centre Locator</Link></li>
              <li><Link href="/load-calculator" className="hover:text-heltron-red hover:underline">Load Calculator</Link></li>
              <li><Link href="/contact-us" className="hover:text-heltron-red hover:underline">Contact Us</Link></li>
            </ul>
          </div>

          {/* Col 5: Policies */}
          <div className="space-y-2">
            <h5 className="font-bold text-gray-900 text-xs mb-3">Policies</h5>
            <ul className="space-y-2 text-gray-600">
              <li><Link href="/privacy-policy" className="hover:text-heltron-red hover:underline">Privacy Policy</Link></li>
              <li><Link href="/terms-and-conditions" className="hover:text-heltron-red hover:underline">Terms &amp; Conditions</Link></li>
              <li><Link href="/cancellation-and-returns" className="hover:text-heltron-red hover:underline">Cancellation and Returns</Link></li>
              <li><Link href="/warranty-policy" className="hover:text-heltron-red hover:underline">Warranty Policy</Link></li>
              <li><Link href="/sustainability-and-epr" className="hover:text-heltron-red hover:underline">E-Waste &amp; EPR Compliance</Link></li>
            </ul>
          </div>

          {/* Col 6: Head Office & Manufacturing Plant */}
          <div className="space-y-2">
            <h5 className="font-bold text-gray-900 text-xs mb-3">Head Office &amp; Plant</h5>
            <div className="space-y-1.5 text-gray-600">
              <p className="font-semibold text-gray-800">
                Heltron Batteries India Pvt. Ltd.
              </p>
              <p>
                KIADB Industrial Area, Nelamangala, Bengaluru, Karnataka - 562130
              </p>
              <p className="pt-1 text-[#0052CC] font-bold">
                connect@heltronindia.com
              </p>
              <p className="font-semibold text-gray-800">
                <a href="tel:+917975319194" className="hover:text-heltron-red transition">
                  +91 79753 19194
                </a>
              </p>
            </div>

            <div className="pt-3 border-t border-gray-200 mt-2">
              <h6 className="font-bold text-gray-900 text-[11px]">Registered Office</h6>
              <p className="text-gray-500 text-[10px] mt-0.5">
                No. 82, 10th Main, JP Nagar 2nd Phase, Bengaluru, Karnataka - 560078
              </p>
              <div className="pt-2">
                <Link
                  href="/contact-us"
                  className="text-[11px] font-bold text-heltron-red hover:underline inline-flex items-center gap-1"
                >
                  <span>Regional Depots &amp; Contacts</span>
                  <span>&rarr;</span>
                </Link>
              </div>
            </div>
          </div>

        </div>

        {/* Government Accreditations & Quality Certifications Showcase */}
        <div className="pt-8 border-t border-gray-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-gray-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Government Accreditations &amp; Quality Certifications</span>
              </span>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Manufactured under stringent Indian statutory standards and international quality benchmarks at Nelamangala, Bengaluru.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-[11px] text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full self-start sm:self-auto">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>100% Statutory Compliant</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {/* 1. Make in India */}
            <div className="bg-white rounded-xl p-3 border border-gray-200 shadow-2xs hover:border-emerald-500/60 hover:shadow-xs transition-all duration-200 flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <span className="text-xl">🇮🇳</span>
              </div>
              <div className="min-w-0">
                <h6 className="font-bold text-gray-900 text-xs truncate">Make In India</h6>
                <p className="text-[10px] text-gray-500 truncate">DPIIT Domestic Plant</p>
              </div>
            </div>

            {/* 2. ISO 9001:2015 & ISO 14001:2015 */}
            <div className="bg-white rounded-xl p-3 border border-gray-200 shadow-2xs hover:border-blue-500/60 hover:shadow-xs transition-all duration-200 flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 text-[#0052CC] font-black text-xs group-hover:scale-105 transition-transform">
                ISO
              </div>
              <div className="min-w-0">
                <h6 className="font-bold text-gray-900 text-xs truncate">ISO 9001:2015</h6>
                <p className="text-[10px] text-gray-500 truncate">ISO 14001:2015 EMS</p>
              </div>
            </div>

            {/* 3. BIS Certified IS 13369 / IS 16046 */}
            <div className="bg-white rounded-xl p-3 border border-gray-200 shadow-2xs hover:border-red-500/60 hover:shadow-xs transition-all duration-200 flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center shrink-0 text-heltron-red font-black text-xs group-hover:scale-105 transition-transform">
                ISI
              </div>
              <div className="min-w-0">
                <h6 className="font-bold text-gray-900 text-xs truncate">BIS IS 13369</h6>
                <p className="text-[10px] text-gray-500 truncate">IS 16046 Standards</p>
              </div>
            </div>

            {/* 4. MNRE Approved */}
            <div className="bg-white rounded-xl p-3 border border-gray-200 shadow-2xs hover:border-amber-500/60 hover:shadow-xs transition-all duration-200 flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0 text-amber-600 font-black text-xs group-hover:scale-105 transition-transform">
                MNRE
              </div>
              <div className="min-w-0">
                <h6 className="font-bold text-gray-900 text-xs truncate">MNRE Approved</h6>
                <p className="text-[10px] text-gray-500 truncate">PM Surya Ghar Subsidy</p>
              </div>
            </div>

            {/* 5. CPCB EPR Certified */}
            <div className="bg-white rounded-xl p-3 border border-gray-200 shadow-2xs hover:border-teal-500/60 hover:shadow-xs transition-all duration-200 flex items-center gap-3 group col-span-2 sm:col-span-1">
              <div className="w-10 h-10 rounded-lg bg-teal-50 border border-teal-100 flex items-center justify-center shrink-0 text-teal-700 font-black text-xs group-hover:scale-105 transition-transform">
                EPR
              </div>
              <div className="min-w-0">
                <h6 className="font-bold text-gray-900 text-xs truncate">CPCB EPR Certified</h6>
                <p className="text-[10px] text-gray-500 truncate">Green Lead Recycling</p>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Security & Encryption Row */}
        <div className="pt-6 border-t border-gray-200 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[11px] font-bold text-gray-700 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-emerald-600" />
              <span>100% Secure &amp; Encrypted Payments:</span>
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-white px-2.5 py-1.5 rounded-lg border border-gray-200 text-[10px] font-extrabold text-gray-800 shadow-2xs flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
                UPI (GPay • PhonePe • Paytm)
              </span>
              <span className="bg-white px-2.5 py-1.5 rounded-lg border border-gray-200 text-[10px] font-extrabold text-[#0052CC] shadow-2xs">
                RuPay
              </span>
              <span className="bg-white px-2.5 py-1.5 rounded-lg border border-gray-200 text-[10px] font-extrabold text-[#1A1F71] shadow-2xs">
                VISA
              </span>
              <span className="bg-white px-2.5 py-1.5 rounded-lg border border-gray-200 text-[10px] font-extrabold text-gray-800 shadow-2xs flex items-center gap-1.5">
                <span className="flex -space-x-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#EB001B] inline-block opacity-90" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F79E1B] inline-block opacity-90" />
                </span>
                MasterCard
              </span>
              <span className="bg-white px-2.5 py-1.5 rounded-lg border border-gray-200 text-[10px] font-semibold text-gray-700 shadow-2xs">
                NetBanking (50+ Banks)
              </span>
              <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1.5 rounded-lg text-[10px] font-bold shadow-2xs">
                No-Cost EMI Available
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-gray-600 bg-white px-3 py-1.5 rounded-lg border border-gray-200 shadow-2xs shrink-0">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span className="font-medium">256-Bit SSL Encrypted Checkout</span>
          </div>
        </div>

        {/* Bottom Social & Copyright Bar */}
        <div className="pt-6 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4 text-gray-500 text-[11px]">
          
          {/* Social Links */}
          <div className="flex items-center gap-3">
            <span className="font-semibold text-gray-700">Connect with Heltron:</span>
            <div className="flex gap-2">
              <a
                href="https://www.linkedin.com/in/heltron-batteries-352579380/"
                target="_blank"
                rel="noopener noreferrer"
                title="Heltron on LinkedIn"
                className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:text-white hover:bg-[#0077B5] hover:border-[#0077B5] transition shadow-2xs hover:scale-105"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="https://www.instagram.com/heltron.india/"
                target="_blank"
                rel="noopener noreferrer"
                title="Heltron on Instagram (@heltron.india)"
                className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:text-white hover:bg-linear-to-tr hover:from-amber-500 hover:via-pink-500 hover:to-purple-600 hover:border-transparent transition shadow-2xs hover:scale-105"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                title="Heltron on Facebook"
                className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:text-white hover:bg-[#1877F2] hover:border-[#1877F2] transition shadow-2xs hover:scale-105"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                title="Heltron on YouTube"
                className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:text-white hover:bg-[#FF0000] hover:border-[#FF0000] transition shadow-2xs hover:scale-105"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Copyright & Legal Links */}
          <div className="flex flex-wrap items-center gap-3 text-center md:text-right">
            <span>© 2026 Heltron Batteries India Pvt. Ltd. All rights reserved.</span>
            <span>•</span>
            <Link href="/privacy-policy" className="hover:text-heltron-red hover:underline">Privacy Policy</Link>
            <span>•</span>
            <Link href="/terms-and-conditions" className="hover:text-heltron-red hover:underline">Terms &amp; Conditions</Link>
            <span>•</span>
            <Link href="/cancellation-and-returns" className="hover:text-heltron-red hover:underline">Cancellation and Returns</Link>
            <span>•</span>
            <Link href="/warranty-policy" className="hover:text-heltron-red hover:underline">Warranty Policy</Link>
          </div>

        </div>

      </div>
    </footer>
  );
}
