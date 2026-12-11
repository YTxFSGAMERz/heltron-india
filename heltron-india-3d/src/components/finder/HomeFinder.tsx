"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Plus,
  Minus,
  Fan,
  Lightbulb,
  Tv,
  Wifi,
  Clock3,
  MapPin,
  Menu,
  X,
  MessageCircle,
  SlidersHorizontal,
  Zap,
  Box,
} from "lucide-react";
import {
  appliances,
  emptyRoom,
  sizeHome,
  type ApplianceId,
  type Buyer,
  type Inverter,
} from "./sizing";
import PowerStory from "./PowerStory";
import "./finder.css";

const icons = {
  "ceiling-fan": Fan,
  "led-bulb-9w": Lightbulb,
  "smart-tv": Tv,
  "wifi-router": Wifi,
};
const wa = "https://wa.me/917975319194";
function Wordmark() {
  return (
    <img
      className="hf-logo"
      src="/finder/heltron-wordmark.png"
      width="122"
      height="23"
      alt="Heltron"
    />
  );
}
const nav = [
  ["Experience", "#experience"],
  ["Batteries", "/products"],
  ["Find a dealer", "/store-locator"],
  ["Support", "/support"],
] as const;

export default function HomeFinder() {
  const [quantities, setQuantities] = useState(emptyRoom),
    [hours, setHours] = useState(4);
  const [buyer, setBuyer] = useState<Buyer>("first"),
    [inverter, setInverter] = useState<Inverter>("unknown"),
    [menu, setMenu] = useState(false);
  const [showDraft, setShowDraft] = useState(false);
  const match = sizeHome(quantities, hours, buyer, inverter);
  const total = Object.values(quantities).reduce((n, v) => n + v, 0);
  useEffect(() => {
    if (!menu) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [menu]);
  function change(id: ApplianceId, delta: number) {
    const max = appliances.find((a) => a.id === id)!.maxQuantity;
    setQuantities((q) => ({
      ...q,
      [id]: Math.min(max, Math.max(0, q[id] + delta)),
    }));
  }
  function toggle(id: ApplianceId) {
    setQuantities((q) => ({ ...q, [id]: q[id] ? 0 : 1 }));
  }
  const header = (
    <header className="hf-header">
      <div className="hf-nav wrap">
        <a href="#experience" className="hf-brand" aria-label="Heltron home">
          <Wordmark />
        </a>
        <nav
          className={menu ? "main-nav shown" : "main-nav"}
          aria-label="Main navigation"
        >
          {nav.map(([label, url], i) => (
            <Link
              key={url}
              href={url}
              className={i === 0 ? "current" : ""}
              onClick={() => setMenu(false)}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="nav-actions">
          <a href={wa} target="_blank" rel="noreferrer" className="nav-contact">
            Talk to Heltron <ArrowUpRight size={15} />
          </a>
          <button
            aria-label={menu ? "Close navigation" : "Open navigation"}
            aria-expanded={menu}
            className="mobile-menu"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
  return (
    <div className="hf" id="experience">
      <a href="#builder" className="hf-skip">
        Skip to backup setup
      </a>

      <main>
        <PowerStory
          header={header}
          quantities={quantities}
          watts={match.watts}
          toggle={toggle}
        />
        <section
          className="builder wrap"
          id="builder"
          aria-labelledby="builder-title"
        >
          <div className="section-heading">
            <div>
              <span className="section-kicker">
                <SlidersHorizontal size={14} /> Backup planner
              </span>
              <h2 id="builder-title">
                Build your backup<span>.</span>
              </h2>
            </div>
            <p>
              Pick the appliances you need and how long you want to keep them
              running.
            </p>
          </div>
          <div className="planner-grid">
            <div className="appliance-column">
              <div className="control-heading">
                <h3>Your appliances</h3>
                <span>{total} selected</span>
              </div>
              <div className="appliance-grid">
                {appliances.map((a) => {
                  const Icon = icons[a.id],
                    count = quantities[a.id];
                  return (
                    <div
                      key={a.id}
                      className={"appliance " + (count ? "selected" : "")}
                    >
                      <button
                        className="appliance-name"
                        aria-label={"Toggle " + a.label}
                        aria-pressed={!!count}
                        onClick={() => toggle(a.id)}
                      >
                        <span className="appliance-icon">
                          <Icon size={22} strokeWidth={1.6} />
                        </span>
                        <span>
                          <strong>{a.label}</strong>
                          <small>{a.defaultWatts} W each</small>
                        </span>
                      </button>
                      <div className="stepper">
                        <button
                          onClick={() => change(a.id, -1)}
                          disabled={!count}
                          aria-label={"Remove one " + a.label}
                        >
                          <Minus size={13} />
                        </button>
                        <output aria-label={a.label + " quantity"}>
                          {count}
                        </output>
                        <button
                          disabled={count >= a.maxQuantity}
                          onClick={() => change(a.id, 1)}
                          aria-label={"Add one " + a.label}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="duration">
                <label htmlFor="duration">
                  <Clock3 size={17} /> Backup duration
                </label>
                <output htmlFor="duration">
                  {hours} {hours === 1 ? "hour" : "hours"}
                </output>
                <input
                  id="duration"
                  type="range"
                  min="1"
                  max="10"
                  value={hours}
                  onChange={(e) => setHours(Number(e.target.value))}
                  style={
                    {
                      "--fill": ((hours - 1) / 9) * 100 + "%",
                    } as React.CSSProperties
                  }
                />
                <div className="slider-limits">
                  <span>1 hour</span>
                  <span>10 hours</span>
                </div>
              </div>
            </div>
            <div className="summary">
              <div className="summary-title">
                <Zap size={17} /> Your home load
              </div>
              <div className="wattage" aria-live="polite">
                {match.watts}
                <span>W</span>
              </div>
              <fieldset>
                <legend>I’m looking for</legend>
                <div className="buyer-options">
                  {(
                    [
                      ["first", "My first system"],
                      ["replacement", "A replacement"],
                    ] as const
                  ).map(([v, label]) => (
                    <label className={v === buyer ? "chosen" : ""} key={v}>
                      <input
                        type="radio"
                        name="buyer"
                        value={v}
                        checked={buyer === v}
                        onChange={() => setBuyer(v)}
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>
              {buyer === "replacement" && (
                <label className="inverter-field">
                  My existing inverter{" "}
                  <select
                    value={inverter}
                    onChange={(e) => setInverter(e.target.value as Inverter)}
                  >
                    <option value="unknown">I don’t know the model</option>
                    <option value="smart1100">Heltron Smart 1100 VA</option>
                    <option value="other">Another inverter</option>
                  </select>
                </label>
              )}
              {total > 0 ? (
                <a className="match-button" href="#battery-match">
                  See my battery match <ArrowRight size={17} />
                </a>
              ) : (
                <a className="match-button" href="#battery-match">
                  Explore the battery <ArrowRight size={17} />
                </a>
              )}
            </div>
          </div>
        </section>
        <section id="battery-match" className="reveal">
          <div className="wrap reveal-grid">
            <div className="viewer-track">
              <a className="match-photo" href="#nps-exterior">
                <img
                  loading="lazy"
                  src="/finder/nps-angle.webp"
                  alt="Heltron NPS-T1500 visual example"
                />
                <span>
                  Return to the NPS-T1500 in 3D <ArrowUpRight size={16} />
                </span>
              </a>
            </div>
            <div className="result-copy">
              <span className="section-kicker">
                <Box size={15} /> Battery explorer
              </span>
              <h2>
                {match.title}
                <span>.</span>
              </h2>
              {!total ? (
                <p>
                  Turn on appliances in the room to find a starting size for
                  your home. You can explore the 150 Ah NPS-T1500 example now.
                </p>
              ) : (
                <>
                  <div className="demand">
                    <Zap size={15} />
                    {match.watts} W <i /> <Clock3 size={15} />
                    {hours} h target
                  </div>
                  {match.battery ? (
                    <>
                      <h3>{match.pairing}</h3>
                      <p>
                        {match.unknown
                          ? "Example assumes a Heltron Smart 1100 VA inverter. Send a photo of your inverter label so Heltron can check the fit."
                          : buyer === "first"
                            ? "Pair with the Heltron Smart 1100 VA inverter."
                            : "Sized for your Heltron Smart 1100 VA inverter."}{" "}
                        Catalog model <strong>{match.battery.sku}</strong>.
                      </p>
                    </>
                  ) : (
                    <p>
                      Your selection exceeds the range of the single-battery
                      home setups in this finder. Heltron can check your load
                      and size a system with you.
                    </p>
                  )}
                  <details>
                    <summary>
                      How this estimate works <ChevronDown size={15} />
                    </summary>
                    <p>
                      We add the selected running loads and use a 12 V
                      single-battery system with an illustrative 80%
                      usable-energy allowance. The target is an estimate.
                      Battery age, appliance starting loads and discharge rate
                      affect actual backup.
                    </p>
                  </details>
                </>
              )}
              <p className="visual-note">
                The 3D example is the NPS-T1500. The finder uses separate
                catalog models for sizing.
              </p>
              {total > 0 ? (
                <>
                  <a
                    className="result-cta"
                    href={wa + "?text=" + encodeURIComponent(match.message)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle size={19} /> Ask Heltron on WhatsApp{" "}
                    <ArrowUpRight size={16} />
                  </a>
                  <button
                    className="draft-toggle"
                    aria-expanded={showDraft}
                    onClick={() => setShowDraft(!showDraft)}
                  >
                    {showDraft ? "Hide" : "Preview"} enquiry{" "}
                    <ChevronDown size={14} />
                  </button>
                  {showDraft && (
                    <p className="message-draft">{match.message}</p>
                  )}
                  <a className="edit-setup" href="#builder">
                    Edit my setup <ArrowRight size={13} />
                  </a>
                </>
              ) : (
                <a href="#builder" className="result-cta">
                  Choose appliances <ArrowRight size={17} />
                </a>
              )}
            </div>
            <div id="battery-story" className="construction-story">
              <span className="section-kicker">
                <Box size={15} /> Inside the battery
              </span>
              <h3>
                Inside a tubular plate<span>.</span>
              </h3>
              <p>
                A metal spine carries current through the plate. Its woven
                sleeve holds the active material in place, while a porous
                separator sits between the positive and negative plates.
              </p>
              <a href="#inside-nps" className="edit-setup">
                Explore the cutaway <ArrowRight size={14} />
              </a>
            </div>
          </div>
        </section>
      </main>
      <footer className="hf-footer">
        <div className="wrap">
          <a href="#experience" aria-label="Heltron home">
            <Wordmark />
          </a>
          <nav aria-label="Footer navigation">
            <Link href="/products">Battery range</Link>
            <Link href="/store-locator">Dealers</Link>
            <Link href="/warranty-policy">Warranty</Link>
            <Link href="/support">Support</Link>
          </nav>
          <span>
            <MapPin size={14} /> Bengaluru, India
          </span>
        </div>
      </footer>
    </div>
  );
}
