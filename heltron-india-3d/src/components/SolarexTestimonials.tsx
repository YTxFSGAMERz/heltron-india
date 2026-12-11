import React from "react";
import { Star, Quote, CheckCircle2 } from "lucide-react";

const TESTIMONIALS = [
  {
    id: 1,
    name: "Dr. K. Srinivas",
    role: "Dental Clinic Director • 200Ah Heavy Duty",
    location: "Sadashivanagar, Bengaluru",
    rating: 5,
    quote: "During power cuts at our dental clinic, our Heltron 200Ah Heavy Tubular battery seamlessly runs our sterilization autoclave, lights, and operating chairs. Over 3 years of heavy daily cycling with zero voltage drops.",
  },
  {
    id: 2,
    name: "Rajeshwar Gowda",
    role: "Plant Operations Director",
    location: "KIADB Industrial Area, Nelamangala",
    rating: 5,
    quote: "We deployed Heltron 220Ah Jumbo Tall Tubular batteries with 100-bar Hadi spines across our factory packaging lines. Over 2.5 years of grueling heavy cycle usage with zero grid dips and zero maintenance headaches.",
  },
  {
    id: 3,
    name: "Vikramaditya Rao",
    role: "Villa Owner • 220Ah Jumbo Tubular",
    location: "Whitefield, Bengaluru",
    rating: 5,
    quote: "Upgraded to the Heltron 220Ah Jumbo Tall Tubular battery. Even during an 8-hour summer grid cut, it powered 4 ceiling fans, LED lights, double-door refrigerator, and Wi-Fi without a hitch. Truly 'Ghar ki Roshni, Bina Rukavat'!",
  },
];

export default function SolarexTestimonials() {
  return (
    <section className="py-20 lg:py-28 bg-solarex-light font-sans overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <span className="text-[#E31B23] font-bold text-xs sm:text-sm uppercase tracking-widest inline-block">
            Verified Customer Stories
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-solarex-dark font-display">
            What Our Clients <span className="text-[#E31B23]">Say</span>
          </h2>
          <div className="w-14 h-1 bg-[#E31B23] mx-auto rounded-full" />
          <p className="text-sm sm:text-base text-gray-500 leading-relaxed pt-2">
            Trusted by over 10,00,000 homes, hospitals, and commercial businesses across Karnataka and India.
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
              <div className="w-12 h-12 rounded-full bg-red-50 text-[#E31B23] flex items-center justify-center">
                <Quote className="w-6 h-6 fill-[#E31B23]" />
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
                  <h4 className="text-sm font-bold text-solarex-dark font-display flex items-center gap-1.5">
                    <span>{item.name}</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#E31B23]" />
                  </h4>
                  <p className="text-[11px] text-[#E31B23] font-medium">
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
