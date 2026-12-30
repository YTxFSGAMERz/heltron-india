import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  BatteryCharging,
  Headphones,
  Zap,
} from "lucide-react";
import LegacySiteLayout from "@/components/LegacySiteLayout";
import Hero from "@/components/home/Hero";
import { Wordmark } from "@/components/home/Header";
import { LoadEstimate, Exchange, Stories } from "@/components/home/Tools";
import { PRODUCTS } from "@/data/products";
import "./home.css";

const models = [150, 200, 220].map(
  (value) =>
    PRODUCTS.find(
      (p) => p.category === "tubular_batteries" && p.capacityValue === value,
    )!,
);
const range = [
  ["Tall tubular batteries", "products/heltron-tubular-render", "/products"],
  ["Home inverters", "products/heltron-inverter-1100", "/inverters"],
  ["E-rickshaw batteries", "products/heltron-eride-120", "/e-ride"],
  [
    "Commercial & solar storage",
    "products/heltron-solar-c10",
    "/solar-solutions",
  ],
];
function Photo({
  file,
  alt = "",
  sizes = "(max-width:760px) 90vw, 44vw",
}: {
  file: string;
  alt?: string;
  sizes?: string;
}) {
  return (
    <Image
      src={"/images/" + file + ".jpg"}
      width={900}
      height={650}
      alt={alt}
      sizes={sizes}
    />
  );
}
function Action({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} className="action">
      {children}
      <ArrowRight />
    </a>
  );
}
export default function HomePage() {
  return (
    <LegacySiteLayout>
      <main className="shop-home">
        <Hero
          models={models
            .map(
              ({
                slug,
                capacity,
                capacityValue,
                sellingPrice,
                voltage,
                warrantyMonths,
              }) => ({
                slug,
                capacity,
                capacityValue,
                sellingPrice,
                voltage,
                warrantyMonths,
              }),
            )
            .reverse()}
        />
        <div className="benefits">
          <a href="#batteries">
            <BatteryCharging />
            <div>
              <strong>Three capacities</strong>150 Ah, 200 Ah and 220 Ah
            </div>
          </a>
          <a href="#technology">
            <Zap />
            <div>
              <strong>Tubular technology</strong>German Hadi spine casting
            </div>
          </a>
          <a href="/support">
            <Headphones />
            <div>
              <strong>Customer support</strong>Get help choosing a battery
            </div>
          </a>
        </div>
        <section className="split pale">
          <Photo file="corporate/nelamangala-automated-assembly" />
          <div>
            <small>About Heltron</small>
            <h2>Tubular batteries from Nelamangala.</h2>
            <p>
              Inside our Bengaluru facility, lead spines are cast, assembled
              into plates and tested for use in home and commercial backup
              systems.
            </p>
            <Action href="/about-us">Inside Heltron</Action>
          </div>
        </section>
        <section id="batteries">
          <small>Compare batteries</small>
          <h2>Choose your battery capacity</h2>
          <div className="cols models">
            {models.map((p) => (
              <div key={p.id}>
                <Image
                  src={p.image}
                  width={400}
                  height={400}
                  sizes="(max-width:760px) 60vw, 22vw"
                  alt={p.name}
                />
                <h3>
                  {p.capacity}
                  <span>₹{p.sellingPrice.toLocaleString("en-IN")}</span>
                </h3>
                <p>
                  {p.subCategory} · {p.warrantyMonths} months warranty
                </p>
                <Action href={"/products/" + p.slug}>
                  {"Explore " + p.capacity}
                </Action>
              </div>
            ))}
          </div>
        </section>
        <section className="pale">
          <small>Explore the range</small>
          <h2>Power solutions</h2>
          <div className="list">
            {range.map(([title, file, url]) => (
              <a key={url} href={url}>
                <Photo file={file} sizes="100px" />
                <h3>{title}</h3>
                <ArrowUpRight />
              </a>
            ))}
          </div>
        </section>
        <div className="storefront-tools">
          <LoadEstimate />
          <section className="split dark" id="technology">
            <Photo
              file="technology/heltron-hadi-spine-cutaway"
              alt="Tubular battery cutaway"
            />
            <div>
              <small>Tubular technology</small>
              <h2>Inside a Heltron battery</h2>
              <p>
                The metal spine carries current through each tubular plate. Take
                a closer look at how the plates, tubes and separators fit
                together.
              </p>
              <Action href="/experience#view-Cutaway">
                Explore the technology
              </Action>
            </div>
          </section>
          <section className="split pale" id="exchange">
            <Exchange />
            <Photo file="products/heltron-tubular-150" />
          </section>
        </div>
        <section className="split dark">
          <div>
            <small>Why Heltron</small>
            <h2>From casting to quality checks</h2>
            <p>
              See how Heltron makes tubular batteries and what support is
              available once yours is installed.
            </p>
            {[
              [
                "Spine casting",
                "Tubular plates use a cast lead spine to carry current through the active material.",
                "#technology",
              ],
              [
                "Battery testing",
                "Explore the assembly and quality checks at our Nelamangala facility.",
                "/about-us",
              ],
              [
                "Warranty support",
                "Find coverage details for your model and learn how to request service.",
                "/warranty-policy",
              ],
            ].map(([title, copy, url], i) => (
              <details key={title}>
                <summary>
                  0{i + 1}　{title}
                </summary>
                <p>
                  {copy}{" "}
                  <a className="text-link" href={url}>
                    Learn more ↗
                  </a>
                </p>
              </details>
            ))}
          </div>
          <Photo file="corporate/factory-spine-casting" />
        </section>
        <section>
          <small>How it works</small>
          <h2>From your first estimate to installation</h2>
          <div className="step">
            <div>
              <span>01</span>
              <h3>Calculate your load</h3>
              <p>List the appliances you need during an outage.</p>
            </div>
            <div>
              <span>02</span>
              <h3>Select a battery</h3>
              <p>Compare capacity, price and warranty.</p>
            </div>
            <div>
              <span>03</span>
              <h3>Factory dispatch</h3>
              <p>Follow your order from the factory to your door.</p>
            </div>
            <div>
              <span>04</span>
              <h3>Doorstep setup</h3>
              <p>Arrange installation and exchange your old battery.</p>
            </div>
          </div>
        </section>
        <section className="pale">
          <small>Installations</small>
          <h2>Heltron in use</h2>
          <div className="cols">
            <div>
              <Photo
                file="corporate/home-inverter-livingroom"
                sizes="(max-width:760px) 90vw, 30vw"
              />
              <h3>Residential backup</h3>
              <p>150 Ah</p>
            </div>
            <div>
              <Photo
                file="corporate/nelamangala-automated-assembly"
                sizes="(max-width:760px) 90vw, 30vw"
              />
              <h3>Industrial automation</h3>
              <p>Nelamangala</p>
            </div>
            <div>
              <Photo
                file="corporate/datacenter-ups-rack"
                sizes="(max-width:760px) 90vw, 30vw"
              />
              <h3>Hospital power bank</h3>
              <p>220 Ah Jumbo</p>
            </div>
          </div>
        </section>
        <section className="quote">
          <div>
            <small>Customer stories</small>
            <h2>What our clients say</h2>
          </div>
          <Stories />
        </section>
        <section className="closing dark">
          <Image src="/images/hero/dusk.webp" alt="" fill sizes="100vw" />
          <h2>
            Ghar Ki Roshni,
            <br />
            Bina Rukavat.
          </h2>
          <Action href="/experience">Experience in 3D</Action>
        </section>
      </main>
      <footer>
        <div>
          <Wordmark />
          <p>
            Nelamangala, Bengaluru
            <br />
            <a href="tel:+917975319194">+91 79753 19194</a>
          </p>
        </div>
        <div>
          <strong>Products</strong>
          <a href="/products">Tubular batteries</a>
          <a href="/inverters">Inverters</a>
          <a href="/commercial-solutions">Commercial</a>
          <a href="/solar-solutions">Solar solutions</a>
        </div>
        <div>
          <strong>Support</strong>
          <a href="/load-calculator">Load calculator</a>
          <a href="#exchange">Battery exchange</a>
          <a href="/blogs">Knowledge hub</a>
          <a href="/contact-us">Contact us</a>
        </div>
        <div>
          <strong>Company</strong>
          <a href="/about-us">About Heltron</a>
          <a href="/contact-us">Corporate HQ</a>
          <a href="/become-a-partner">Become a partner</a>
          <a href="/careers">Careers</a>
          <a href="/media-room">Media room</a>
        </div>
        <div className="legal">
          © Heltron India
          <span>
            <a href="/privacy-policy">Privacy policy</a>
            <a href="/terms-and-conditions">Terms of use</a>
            <a href="/cancellation-and-returns">Returns</a>
            <a href="/sustainability-and-epr">Recycling</a>
          </span>
        </div>
      </footer>
    </LegacySiteLayout>
  );
}
