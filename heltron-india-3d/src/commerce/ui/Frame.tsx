"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  ChevronDown,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Search,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { whatsappLink } from "@/config/brand.config";
import { Mark } from "./Parts";
import "./heltron.css";

const sections = [
  [
    "Products",
    [
      ["All products", "/products"],
      ["Inverter batteries", "/products?category=tubular_batteries"],
      ["Inverters & UPS", "/inverters"],
      ["Compare products", "/compare"],
      ["Shop by model", "/shop"],
    ],
  ],
  [
    "Solutions",
    [
      ["Load calculator", "/load-calculator"],
      ["Solar power", "/solar-solutions"],
      ["E-Ride traction", "/e-ride"],
      ["Commercial power", "/commercial-solutions"],
      ["Battery exchange", "/sustainability-and-epr"],
    ],
  ],
  [
    "Support",
    [
      ["Service & registration", "/support"],
      ["Track an order", "/track"],
      ["Find a store", "/store-locator"],
      ["Warranty policy", "/warranty-policy"],
      ["Contact Heltron", "/contact-us"],
    ],
  ],
  [
    "Company",
    [
      ["About Heltron", "/about-us"],
      ["Become a partner", "/become-a-partner"],
      ["Guides & insights", "/blogs"],
      ["Media room", "/media-room"],
      ["Careers", "/careers"],
    ],
  ],
] as const;
const policies = [
  ["Warranty", "/warranty-policy"],
  ["Returns", "/cancellation-and-returns"],
  ["Privacy", "/privacy-policy"],
  ["Terms", "/terms-and-conditions"],
];
function Header() {
  const { totalItems } = useCart();
  const path = usePathname();
  const [opened, set] = useState(""),
    root = useRef<HTMLElement>(null),
    mobile = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    set("");
    mobile.current?.close();
  }, [path]);
  useEffect(() => {
    function outside(e: Event) {
      if (!root.current?.contains(e.target as Node)) set("");
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape" && opened) {
        root.current?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus();
        set("");
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [opened]);
  const cart = (
    <Link href="/cart" className="ht-icon ht-bag" aria-label={"Cart, " + totalItems + " items"}>
      <ShoppingBag />
      {totalItems > 0 && <b>{totalItems > 99 ? "99+" : totalItems}</b>}
    </Link>
  );
  return (
    <>
      <div className="ht-top">
        <div className="ht-wrap">
          <span>
            Heltron India <i /> Power systems
          </span>
          <div>
            <Link href="/track">Track order</Link>
            <Link href="/store-locator">
              <MapPin /> Find a store
            </Link>
            <a href="tel:+917975319194">
              <Phone /> +91 79753 19194
            </a>
          </div>
        </div>
      </div>
      <header className="ht-header" ref={root}>
        <div className="ht-wrap">
          <button
            className="ht-icon ht-menu-toggle"
            aria-label="Open menu"
            onClick={() => mobile.current?.showModal()}
          >
            <Menu />
          </button>
          <Mark />
          <nav aria-label="Main" className="ht-main-nav">
            {sections.map(([name, links]) => (
              <div key={name}>
                <button
                  aria-expanded={opened === name}
                  aria-controls={"ht-menu-" + name}
                  className={
                    links.some(([, to]) => path === to) ||
                    (path.startsWith("/products/") && name === "Products")
                      ? "active"
                      : ""
                  }
                  onClick={() => set(opened === name ? "" : name)}
                >
                  {name}
                  <ChevronDown />
                </button>
                <div hidden={opened !== name} className="ht-pop" id={"ht-menu-" + name}>
                  {links.map(([title, href]) => (
                    <Link key={href} href={href} onClick={() => set("")}>
                      {title}
                      <ArrowUpRight />
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </nav>
          <div className="ht-tools">
            <Link className="ht-calculator ht-btn small" href="/load-calculator">
              <Calculator />
              Load calculator
            </Link>
            <Link aria-label="Search products" className="ht-icon" href="/products?find=1#browse">
              <Search />
            </Link>
            <Link aria-label="My account" className="ht-icon" href="/account">
              <UserRound />
            </Link>
            {cart}
          </div>
        </div>
      </header>
      <dialog aria-label="Navigation" ref={mobile} className="ht-dialog ht-menu">
        <div className="ht-between">
          <Mark />
          <button className="ht-icon" aria-label="Close menu" onClick={() => mobile.current?.close()}>
            <X />
          </button>
        </div>
        <nav
          aria-label="Mobile"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) mobile.current?.close();
          }}
        >
          {sections.map(([name, links]) => (
            <details key={name} open={name === "Products"}>
              <summary>
                {name}
                <ChevronDown />
              </summary>
              {links.map(([title, href]) => (
                <Link key={title} href={href}>
                  {title}
                  <ArrowRight />
                </Link>
              ))}
            </details>
          ))}
          <Link href="/account">
            My account
            <UserRound />
          </Link>
          <Link href="/cart">
            Cart ({totalItems})<ShoppingBag />
          </Link>
        </nav>
      </dialog>
    </>
  );
}
function Footer() {
  return (
    <footer className="ht-footer">
      <div className="ht-wrap">
        <div className="ht-footer-lead">
          <Mark />
          <a
            href={whatsappLink("Hello Heltron, I have a product question.")}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle /> Ask Heltron <ArrowUpRight />
          </a>
        </div>
        <div className="ht-sitemap">
          {sections.map(([name, links]) => (
            <div key={name}>
              <h2>{name}</h2>
              {links.map(([title, href]) => (
                <Link key={href} href={href}>
                  {title}
                </Link>
              ))}
            </div>
          ))}
          <div>
            <h2>Get in touch</h2>
            <a href="tel:+917975319194">+91 79753 19194</a>
            <Link href="/contact-us">Send an enquiry</Link>
            <a href="https://www.instagram.com/heltron.india/" rel="noopener noreferrer" target="_blank">
              Instagram <ArrowUpRight />
            </a>
            <Link href="/account">My account</Link>
          </div>
        </div>
        <div className="ht-legal">
          <span>© {new Date().getFullYear()} Heltron India</span>
          {policies.map(([name, href]) => (
            <Link key={name} href={href}>
              {name}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
export default function Frame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { ready } = useCart();
  if (pathname === "/admin" || pathname.startsWith("/admin/"))
    return (
      <div className="ht ht-ops" data-ready={ready}>
        {children}
      </div>
    );
  return (
    <div className="ht ht-site" data-ready={ready}>
      <a className="ht-skip" href="#main">
        Skip to content
      </a>
      {process.env.NEXT_PUBLIC_HELTRON_READ_ONLY === "true" && (
        <div
          role="status"
          style={{
            background: "#111",
            color: "#fff",
            padding: "10px 16px",
            textAlign: "center",
            fontSize: 14,
          }}
        >
          Preview only · Orders, forms and sign-in are unavailable. Please use sample details.
        </div>
      )}
      <Header />
      <main tabIndex={-1} id="main">
        {children}
      </main>
      <Footer />
    </div>
  );
}
