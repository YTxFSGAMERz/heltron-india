"use client";
import HeroBackdrop from "./HeroBackdrop";
import Image from "next/image";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, ShieldCheck, Zap } from "lucide-react";
import type { Product } from "@/data/products";
type Model = Pick<
  Product,
  | "capacity"
  | "slug"
  | "sellingPrice"
  | "capacityValue"
  | "voltage"
  | "warrantyMonths"
>;
const descriptions: Record<number, string> = {
  220: "The 220 Ah Jumbo tall tubular battery for homes, clinics and businesses with heavy loads.",
  200: "The 200 Ah tall tubular battery for longer backup at home or in a small office.",
  150: "The 150 Ah tall tubular battery for everyday essentials like fans, lights and Wi-Fi.",
};
export default function Hero({ models }: { models: Model[] }) {
  const [active, setActive] = useState(models[0]);
  const label = (p: Model) =>
    p.capacity + (p.capacityValue === 220 ? " Jumbo" : "");
  return (
    <div className="home-hero">
      <HeroBackdrop />
      <div className="hero-text">
        <small>Heavy-duty tubular batteries</small>
        <h1>
          Ghar Ki Roshni,
          <br />
          <span>Bina Rukavat.</span>
        </h1>
        <p key={active.slug}>{descriptions[active.capacityValue]}</p>
      </div>
      <figure>
        <Image
          src="/images/hero/tubular.webp"
          alt="Heltron tall tubular battery"
          width={1024}
          height={1024}
          sizes="(max-width:760px) 60vw, 32vw"
          preload
        />
        <figcaption aria-live="polite">
          <div className="model-price">
            {label(active)}
            <span key={active.slug}>
              ₹{active.sellingPrice.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="model-details">
            <span>
              <Zap size={16} aria-hidden />
              {active.voltage} V
            </span>
            <a href="/warranty-policy">
              <ShieldCheck size={17} aria-hidden />
              {active.warrantyMonths}-month warranty
            </a>
          </div>
        </figcaption>
      </figure>
      <div
        className="capacities"
        role="group"
        aria-label="Select battery capacity"
      >
        {models.map((p) => (
          <button
            key={p.slug}
            aria-pressed={p.slug === active.slug}
            onClick={() => setActive(p)}
          >
            {label(p)}
          </button>
        ))}
      </div>
      <div className="hero-actions">
        <a className="action" href={"/products/" + active.slug}>
          Explore {label(active)} <ArrowRight />
        </a>
        <a href="#calculator">
          Load calculator <ArrowUpRight size={20} />
        </a>
      </div>
    </div>
  );
}
