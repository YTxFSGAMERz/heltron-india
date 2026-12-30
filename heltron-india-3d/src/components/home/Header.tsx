"use client";
import { useEffect, useRef, useState } from "react";
import {
  Box,
  ChevronDown,
  MapPin,
  Menu,
  Phone,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";

const menus = {
  Batteries: [
    ["All batteries", "/products"],
    ["Home inverter batteries", "/#batteries"],
    ["E-ride", "/e-ride"],
    ["Load calculator", "/load-calculator"],
    ["Battery exchange", "/#exchange"],
    ["Compare", "/compare"],
  ],
  Support: [
    ["Help centre", "/support"],
    ["Knowledge hub", "/blogs"],
    ["Contact us", "/contact-us"],
    ["WhatsApp", "https://wa.me/917975319194"],
    ["Store locator", "/store-locator"],
    ["Track order", "/track"],
    ["Warranty", "/warranty-policy"],
    ["My account", "/account"],
  ],
};
const links = [
  ["Inverters", "/inverters"],
  ["Commercial", "/commercial-solutions"],
  ["Solar", "/solar-solutions"],
];
export function Wordmark() {
  return (
    <a className="wordmark" href="/" aria-label="Heltron home">
      <img
        src="/finder/heltron-wordmark.png"
        alt="Heltron"
        width="420"
        height="79"
      />
    </a>
  );
}
export default function Header({
  onOpenPincodeModal,
  currentPincode,
}: {
  onOpenPincodeModal: () => void;
  currentPincode: string;
}) {
  const { totalItems } = useCart();
  const [open, setOpen] = useState("");
  const ref = useRef<HTMLElement>(null);
  function toggle(id: string) {
    setOpen((prev) => (prev === id ? "" : id));
  }
  useEffect(() => {
    if (!open) return;
    function close(e: Event) {
      if (!ref.current?.contains(e.target as Node)) setOpen("");
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        ref.current
          ?.querySelector<HTMLButtonElement>("button[aria-expanded=true]")
          ?.focus();
        setOpen("");
      }
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  function menu(name: keyof typeof menus, mobile = false) {
    if (mobile)
      return (
        <details name="mobile-sections">
          <summary>
            {name}
            <ChevronDown size={17} />
          </summary>
          {items(menus[name])}
        </details>
      );
    return (
      <div className="dropdown">
        <button aria-expanded={open === name} onClick={() => toggle(name)}>
          {name}
          <ChevronDown size={16} />
        </button>
        {open === name && <div className="flyout">{items(menus[name])}</div>}
      </div>
    );
  }
  function items(list: string[][]) {
    return list.map(([name, url]) => (
      <a href={url} key={url} onClick={() => setOpen("")}>
        {name}
      </a>
    ));
  }
  return (
    <header ref={ref} className="home-header">
      <div className="utility">
        <a href="/contact-us">
          <MapPin />
          Nelamangala, Bengaluru
        </a>
        <a href="tel:+917975319194">
          <Phone />
          +91 79753 19194
        </a>
        <button
          onClick={() => {
            setOpen("");
            onOpenPincodeModal();
          }}
        >
          <MapPin />
          PIN {currentPincode}
        </button>
        <a href="/become-a-partner">Become a Partner</a>
      </div>
      <div className="home-bar">
        <button
          className="compact-menu"
          aria-label="Menu"
          aria-expanded={open === "menu"}
          onClick={() => toggle("menu")}
        >
          {open === "menu" ? <X /> : <Menu />}
        </button>
        <Wordmark />
        <nav aria-label="Main">
          {menu("Batteries")}
          {items(links)}
          {menu("Support")}
          <a href="/about-us">About</a>
        </nav>
        <a className="action" href="/experience">
          <Box size={19} />
          Experience in 3D
        </a>
        <button
          aria-label="Search products"
          aria-expanded={open === "search"}
          onClick={() => toggle("search")}
        >
          <Search />
        </button>
        <a
          className="home-cart"
          aria-label={"Shopping cart with " + totalItems + " items"}
          href="/cart"
        >
          <ShoppingCart />
          {totalItems > 0 && <sup>{totalItems}</sup>}
        </a>
      </div>
      {open === "menu" && (
        <nav className="flyout mobile-links" aria-label="Mobile">
          {menu("Batteries", true)}
          {items(links)}
          {menu("Support", true)}
          {items([
            ["About", "/about-us"],
            ["Become a Partner", "/become-a-partner"],
          ])}
        </nav>
      )}
      {open === "search" && (
        <form className="flyout search-form" role="search" action="/shop">
          <input
            autoFocus
            required
            maxLength={100}
            name="q"
            aria-label="Search catalogue"
            placeholder="Search batteries, solar, inverters…"
          />
          <button className="action">Search</button>
        </form>
      )}
    </header>
  );
}
