import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { Entry } from "../server/catalogue";
import { Label } from "./Parts";

export function Body({ text }: { text: string }) {
  return (
    <div className="ht-prose">
      {text
        .trim()
        .split(/\n{2,}/g)
        .map((t, i) =>
          t.startsWith("## ") ? (
            <h2 key={i}>{t.slice(3)}</h2>
          ) : t.startsWith("- ") ? (
            <ul key={i}>
              {t.split(/\n- /).map((s, k) => (
                <li key={k}>{s.replace(/^- /, "")}</li>
              ))}
            </ul>
          ) : (
            <p key={i}>{t}</p>
          ),
        )}
    </div>
  );
}
export function EditorialImage({
  src,
  alt = "",
  priority = false,
}: {
  src: string;
  alt?: string;
  priority?: boolean;
}) {
  return (
    <div className="ht-story-photo">
      <Image src={src} alt={alt} fill priority={priority} sizes="(max-width: 760px) 100vw, 52vw" />
    </div>
  );
}
export function CustomCopy({ content, id }: { content: Entry[]; id: string }) {
  const page = content.find((e) => e.id === id && e.type === "page" && e.published);
  return page ? (
    <section className="ht-wrap ht-section ht-split">
      <div className="ht-stack">
        <Label>{page.topic || "Heltron India"}</Label>
        <h2>{page.title}</h2>
        <p>{page.summary}</p>
        {page.image && <EditorialImage src={page.image} />}
      </div>
      <div className="ht-stack">
        <Body text={page.body} />
        {page.link && (
          <Link className="ht-link" href={page.link}>
            Read more <ArrowUpRight />
          </Link>
        )}
      </div>
    </section>
  ) : null;
}
export function Process({ steps }: { steps: [string, string][] }) {
  return (
    <ol className="ht-process">
      {steps.map(([h, p], i) => (
        <li key={h}>
          <span>{String(i + 1).padStart(2, "0")}</span>
          <div>
            <h3>{h}</h3>
            <p>{p}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
