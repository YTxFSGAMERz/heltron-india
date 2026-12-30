"use client";
import { useState } from "react";
import { ArrowRight, ArrowLeft, Minus, Plus } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { PRODUCTS } from "@/data/products";
import { exchangeCreditLimitPaise, money } from "@/commerce/model";
import { emptyRoom, sizeHome } from "@/components/finder/sizing";

const fields = [
  "Ceiling fans",
  "LED lights",
  "Wi-Fi router",
  "Hours of backup",
];
export function LoadEstimate() {
  const [values, setValues] = useState([2, 4, 1, 3]);
  const [show, setShow] = useState(false);
  function change(index: number, delta: number) {
    setValues((prev) => prev.map((n, i) => (i === index ? n + delta : n)));
  }
  const [fans, lights, routers, hours] = values;
  const match = sizeHome(
    {
      ...emptyRoom,
      "ceiling-fan": fans,
      "led-bulb-9w": lights,
      "wifi-router": routers,
    },
    hours,
    "first",
    "unknown",
  );
  return (
    <section className="split" id="calculator">
      <div>
        <small>Load calculator</small>
        <h2>What needs to stay on during a power cut?</h2>
        <p>
          Choose the appliances you use together and the hours of backup you
          need to estimate battery capacity.
        </p>
        <button className="action" onClick={() => setShow(true)}>
          Calculate my load <ArrowRight />
        </button>
        {show && (
          <p role="status">
            {match.watts} W ·{" "}
            {match.reason ||
              "Estimated setup: " +
                match.pairing +
                " with " +
                (match.inverter?.sku ?? "a compatible inverter")}
            <br />
            <a className="text-link" href="/load-calculator">
              Open full calculator ↗
            </a>
          </p>
        )}
      </div>
      <div>
        {fields.map((label, i) => (
          <div className="row" key={label}>
            {label}
            <div className="counts">
              <button
                aria-label={"Decrease " + label}
                disabled={values[i] <= (i === 3 ? 1 : 0)}
                onClick={() => change(i, -1)}
              >
                <Minus size={18} />
              </button>
              {values[i]}
              <button
                aria-label={"Increase " + label}
                disabled={values[i] >= (i === 3 ? 10 : 20)}
                onClick={() => change(i, 1)}
              >
                <Plus size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
const eligible = PRODUCTS.filter(
  (p) => p.category === "tubular_batteries" && p.inStock,
);
export function Exchange() {
  const [kind, setKind] = useState("Tall tubular");
  const [capacity, setCapacity] = useState("150 Ah");
  const [replacement, setReplacement] = useState(eligible[0]);
  const [show, setShow] = useState(false);
  const [added, setAdded] = useState(false);
  const { addToCart, modify } = useCart();
  return (
    <div>
      <small>Battery exchange</small>
      <h2>Replacing your old battery?</h2>
      <p>
        Choose the type and capacity printed on your battery to check the
        provisional exchange credit.
      </p>
      <label className="row">
        Battery type
        <select
          value={kind}
          onChange={(e) => {
            setKind(e.target.value);
            setShow(false);
          }}
        >
          {["Tall tubular", "Flat plate", "Compact tubular"].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <label className="row">
        Capacity
        <select
          value={capacity}
          onChange={(e) => {
            setCapacity(e.target.value);
            setShow(false);
          }}
        >
          {[100, 150, 200, 220].map((n) => (
            <option key={n}>{n} Ah</option>
          ))}
        </select>
      </label>
      <button className="action" onClick={() => setShow(true)}>
        Check exchange value <ArrowRight />
      </button>
      {show && (
        <div>
          <p role="status">
            {capacity} · {kind}. Up to {money(exchangeCreditLimitPaise)}{" "}
            provisional credit per order. Final value depends on inspection.
          </p>
          {added ? (
            <a className="text-link" href="/cart">
              Review exchange in cart →
            </a>
          ) : (
            <>
              <label className="row">
                New battery
                <select
                  value={replacement.id}
                  onChange={(e) =>
                    setReplacement(
                      eligible.find((p) => p.id === e.target.value)!,
                    )
                  }
                >
                  {eligible.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.capacity} · ₹{p.sellingPrice.toLocaleString("en-IN")}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="action"
                onClick={() => {
                  addToCart(replacement, 1);
                  modify({ exchange: true });
                  setAdded(true);
                }}
              >
                Add battery and request exchange <ArrowRight />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
const TESTIMONIALS = [
  {
    id: 1,
    name: "Dr. K. Srinivas",
    role: "Dental Clinic Director • 200Ah Heavy Duty",
    location: "Sadashivanagar, Bengaluru",
    rating: 5,
    quote:
      "During power cuts at our dental clinic, our Heltron 200Ah Heavy Tubular battery seamlessly runs our sterilization autoclave, lights, and operating chairs. Over 3 years of heavy daily cycling with zero voltage drops.",
  },
  {
    id: 2,
    name: "Rajeshwar Gowda",
    role: "Plant Operations Director",
    location: "KIADB Industrial Area, Nelamangala",
    rating: 5,
    quote:
      "We deployed Heltron 220Ah Jumbo Tall Tubular batteries with 100-bar Hadi spines across our factory packaging lines. Over 2.5 years of grueling heavy cycle usage with zero grid dips and zero maintenance headaches.",
  },
  {
    id: 3,
    name: "Vikramaditya Rao",
    role: "Villa Owner • 220Ah Jumbo Tubular",
    location: "Whitefield, Bengaluru",
    rating: 5,
    quote:
      "Upgraded to the Heltron 220Ah Jumbo Tall Tubular battery. Even during an 8-hour summer grid cut, it powered 4 ceiling fans, LED lights, double-door refrigerator, and Wi-Fi without a hitch. Truly 'Ghar ki Roshni, Bina Rukavat'!",
  },
];

export function Stories() {
  const [index, setIndex] = useState(0);
  const story = TESTIMONIALS[index];
  return (
    <div aria-live="polite">
      <blockquote key={story.id}>“{story.quote}”</blockquote>
      <div className="line">
        <p>
          {story.name} · {story.location}
        </p>
        <div className="counts">
          <button
            aria-label="Previous story"
            onClick={() =>
              setIndex((index + TESTIMONIALS.length - 1) % TESTIMONIALS.length)
            }
          >
            <ArrowLeft />
          </button>
          {index + 1}/{TESTIMONIALS.length}
          <button
            aria-label="Next story"
            onClick={() => setIndex((index + 1) % TESTIMONIALS.length)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
}
