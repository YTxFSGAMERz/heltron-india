import type { Metadata } from "next";
import HomeFinder from "@/components/finder/HomeFinder";
import { brand } from "@/config/brand.config";
import { tubular } from "@/lib/power";
import { PRODUCTS, B2B_PRODUCTS } from "@/data/products";
import { cycles } from "@/components/finder/cellStudy";
import { layers, stackedStage } from "@/components/finder/journey";

export const metadata: Metadata = {
  title: { absolute: "Heltron India | Home Inverter Battery Finder & 3D Explorer" },
  description:
    "Choose your appliances, simulate a power cut and see inside a Heltron tubular inverter battery. Estimate your backup hours and ask Heltron for a quote.",
  alternates: { canonical: "/experience" },
  openGraph: {
    url: "/experience",
    title: "After dusk. A Heltron home.",
    description: "Explore the journey from a light in your living room to the six cells that keep it on.",
    images: [{ url: "/experience/garden.webp", width: 1320, height: 825 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "After dusk | Heltron India",
    images: ["/experience/garden.webp"],
  },
};

export default function Home() {
  return (
    <>
      <link
        rel="preload"
        as="image"
        type="image/avif"
        href="/experience/arrival-portrait.avif"
        media={stackedStage}
        fetchPriority="high"
      />
      <HomeFinder>
        <div className="n-reference">
          <h2>Home inverter batteries</h2>
          <p>Rated at C20, with a nominal voltage of 12 V. Dimensions are length × width × height.</p>
          <dl>
            {tubular.map((p) => (
              <div key={p.sku}>
                <dt>
                  <a href={"/products/" + p.slug}>{p.sku}</a> · {p.capacity}
                </dt>
                <dd>
                  {p.name}. {p.warranty}. {p.specs["Dimensions (L x W x H)"]}
                </dd>
              </div>
            ))}
          </dl>
          <h2>Inside a tubular battery</h2>
          <dl>
            {layers.map(([id, name, detail]) => (
              <div key={id}>
                <dt>{name}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
          <p>
            Explore the NPS-T1500 and PULSE1600 label studies in the studio. Home sizing uses the HTB catalog.
          </p>
          <h2>Charge and discharge</h2>
          <p>{cycles.discharge.description}</p>
          <p>{cycles.charge.description}</p>
          <h2>Other Heltron systems</h2>
          <dl>
            {PRODUCTS.filter((p) => p.category !== "tubular_batteries").map((p) => (
              <div key={p.sku}>
                <dt>
                  <a href={"/products/" + p.slug}>{p.sku}</a>
                </dt>
                <dd>
                  {p.name}. {p.capacity} · {p.voltage} V · {p.warranty}
                </dd>
              </div>
            ))}
          </dl>
          <h2>Commercial systems</h2>
          {B2B_PRODUCTS.map((p) => (
            <div key={p.name}>
              <h3>{p.series}</h3>
              <dl>
                {p.models.map((m) => (
                  <div key={m.sku}>
                    <dt>{m.sku}</dt>
                    <dd>
                      {m.rating} · {m.batteryBus} · {m.dimensions}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
          <p>
            <a href="/commercial-solutions">Commercial specifications</a>
          </p>
          <p>{brand.studio} · Bengaluru, India</p>
        </div>
      </HomeFinder>
    </>
  );
}
