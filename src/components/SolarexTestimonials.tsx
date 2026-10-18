import React from "react";
import { Star, Quote, CheckCircle2 } from "lucide-react";

const TESTIMONIALS = [
  {
    id: 1,
    name: "Dr. K. Srinivas",
    role: "Homeowner • 3kW Rooftop Solar",
    location: "Jayanagar, Bengaluru",
    rating: 5,
    quote: "Our monthly BESCOM electricity bill dropped from ₹4,400 to just ₹190 after installing Heltron's 3kW solar rooftop kit. The ₹78,000 Central subsidy was directly deposited to my Canara Bank account within 24 days with zero paperwork hassle.",
  },
  {
    id: 2,
    name: "Rajeshwar Gowda",
    role: "Plant Operations Director",
    location: "KIADB Industrial Area, Nelamangala",
    rating: 5,
    quote: "We deployed Heltron 200Ah Tall Tubular batteries with 100-bar Hadi spines across our automated assembly packaging line. Over 2.5 years of grueling heavy cycle usage with zero grid dips and absolute zero maintenance headaches.",
  },
  {
    id: 3,
    name: "Vikramaditya Rao",
    role: "Villa Owner • 5kW Hybrid Solar",
    location: "Whitefield, Bengaluru",
    rating: 5,
    quote: "During heavy summer load-shedding, Heltron's 5kW hybrid inverter and C10 deep-cycle battery bank seamlessly powers our entire household—including a 1.5-ton inverter air conditioner, double-door refrigerator, and Wi-Fi router.",
  },
];

export default function SolarexTestimonials() {
  return (
    <section className="py-20 lg:py-28 bg-[#F0F4F9] font-sans overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <span className="text-[#32C36C] font-bold text-xs sm:text-sm uppercase tracking-widest inline-block">
            Customer Testimonials
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#253745] font-display">
            What Our Clients <span className="text-[#32C36C]">Say</span>
          </h2>
          <div className="w-14 h-1 bg-[#32C36C] mx-auto rounded-full" />
          <p className="text-sm sm:text-base text-gray-500 leading-relaxed pt-2">
            Trusted by over 1 million homes, hospitals, and industrial facilities across Karnataka.
          </p>
        </div>

        {/* Testimonials Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TESTIMONIALS.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-8 solarex-shadow solarex-card-hover border border-gray-100 flex flex-col justify-between space-y-6 relative"
            >
              {/* Quote Icon */}
              <div className="w-12 h-12 rounded-full bg-[#E8F8F0] text-[#32C36C] flex items-center justify-center">
                <Quote className="w-6 h-6 fill-[#32C36C]" />
              </div>

              {/* 5-Star Rating */}
              <div className="flex items-center gap-1">
                {[...Array(item.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>

              {/* Quote Body */}
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed italic">
                &ldquo;{item.quote}&rdquo;
              </p>

              {/* Author Info */}
              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-[#253745] font-display flex items-center gap-1.5">
                    <span>{item.name}</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#32C36C]" />
                  </h4>
                  <p className="text-[11px] text-[#32C36C] font-medium">
                    {item.role}
                  </p>
                  <p className="text-[11px] text-gray-400">
                    {item.location}
                  </p>
                </div>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
