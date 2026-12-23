import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronRight, AlertCircle, LoaderCircle, Check, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import type { SaleProduct } from "../model";
export function Mark() {
  return <Link aria-label="Heltron India home" className="ht-mark" href="/" prefetch={false} />;
}
export function Go({
  href,
  children,
  kind = "",
  external = false,
}: {
  href: string;
  children: ReactNode;
  kind?: string;
  external?: boolean;
}) {
  const inner = (
    <>
      {children}
      {external ? <ArrowUpRight /> : <ArrowRight />}
    </>
  );
  return external || !href.startsWith("/") ? (
    <a
      className={"ht-btn " + kind}
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {inner}
    </a>
  ) : (
    <Link href={href} className={"ht-btn " + kind}>
      {inner}
    </Link>
  );
}
export function Busy({ children = "Loading…" }: { children?: ReactNode }) {
  return (
    <span className="ht-inline" role="status">
      <LoaderCircle className="ht-spin" size={18} />
      {children}
    </span>
  );
}
export function Notice({ children, error = false }: { children: ReactNode; error?: boolean }) {
  return children ? (
    <div className={"ht-note" + (error ? " is-error" : "")} role={error ? "alert" : "status"}>
      {error ? <AlertCircle size={19} /> : <Check size={19} />}
      <div>{children}</div>
    </div>
  ) : null;
}
export function Crumbs({ name, parent }: { name: string; parent?: [string, string] }) {
  return (
    <nav className="ht-crumbs ht-wrap" aria-label="Breadcrumb">
      <Link href="/" prefetch={false}>
        Home
      </Link>
      <ChevronRight />
      {parent && (
        <>
          <Link href={parent[1]}>{parent[0]}</Link>
          <ChevronRight />
        </>
      )}
      <span aria-current="page">{name}</span>
    </nav>
  );
}
export function Label({ children }: { children: ReactNode }) {
  return (
    <p className="ht-eyebrow">
      <i aria-hidden />
      {children}
    </p>
  );
}
export function Sweep() {
  return (
    <svg className="ht-wave" aria-hidden viewBox="0 0 360 140" preserveAspectRatio="none">
      <path d="M0 0H360C252 4 196 129 0 116Z" fill="white" />
      <path d="M0 0H348C231 4 177 114 0 101Z" fill="currentColor" />
      <path d="M0 116C195 126 242 7 360 0C255 14 196 140 0 124Z" fill="currentColor" />
    </svg>
  );
}
export function ProductPhoto({
  p,
  large = false,
  priority = false,
}: {
  p: SaleProduct;
  large?: boolean;
  priority?: boolean;
}) {
  const wide = !!p.imageNote;
  return (
    <div className={"ht-photo" + (wide ? " wide" : "") + (large ? " large" : "")}>
      <Image
        src={p.image}
        fill
        sizes={large ? "(max-width: 768px) 100vw, 52vw" : "(max-width: 640px) 90vw, 340px"}
        alt={p.imageNote || p.name}
        priority={priority}
      />
      {large && (
        <>
          <Sweep />
          <span aria-hidden className="ht-mark" />
          {p.imageNote && <small>{p.imageNote}</small>}
        </>
      )}
    </div>
  );
}
export function Banner({
  title,
  kicker,
  description,
  image,
  children,
  dark = false,
}: {
  title: string;
  kicker: string;
  description: string;
  image?: string;
  children?: ReactNode;
  dark?: boolean;
}) {
  return (
    <section className={"ht-banner" + (dark ? " dark" : "") + (image ? " photo" : "")}>
      <div className="ht-wrap">
        <div className="ht-intro">
          <Label>{kicker}</Label>
          <h1>{title}</h1>
          <p>{description}</p>
          {children}
        </div>
        {image && (
          <div className="ht-feature">
            <Image src={image} alt="" priority sizes="(max-width: 700px) 100vw, 56vw" fill />
            <i />
          </div>
        )}
      </div>
    </section>
  );
}
export function Empty({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="ht-empty">
      <h2>{title}</h2>
      {children}
    </div>
  );
}
export function Row({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="ht-row">
      <span>{label}</span>
      <strong>{children}</strong>
    </div>
  );
}
export function Field({
  label,
  children,
  hint,
  wide = false,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
  wide?: boolean;
}) {
  return (
    <label className={"ht-field" + (wide ? " span" : "")}>
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}
export function Submit({
  children,
  pending,
  disabled = false,
}: {
  children: ReactNode;
  pending: boolean;
  disabled?: boolean;
}) {
  return (
    <button type="submit" disabled={pending || disabled} aria-busy={pending} className="ht-btn">
      {children}
      {pending ? <LoaderCircle className="ht-spin" aria-label="Saving" /> : <ArrowRight />}
    </button>
  );
}
export function Call({ kind = "outline" }: { kind?: string }) {
  return (
    <Go kind={kind} href="tel:+917975319194">
      Call Heltron
    </Go>
  );
}
