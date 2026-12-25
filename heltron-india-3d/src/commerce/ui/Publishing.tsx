"use client";
import { useState } from "react";
import Image from "next/image";
import { ChevronRight, Smartphone, Monitor } from "lucide-react";
import {
  categories,
  checks,
  uses,
  permitted,
  price,
  actionFor,
  requirements,
  emptyBasket,
  dateText,
  type SaleProduct,
  type Staff,
  type Purpose,
} from "../model";
import type { Entry, Publication } from "../server/catalogue";
import { Label, Field, Row } from "./Parts";
import { Command, Input, Panel, ReadState, Reload, Select, type Values } from "./StaffParts";
import { useData } from "./http";
type Value = Entry | SaleProduct;
type Section = "catalogue" | "content";
type List = { rows: Value[]; drafts: Publication[] };
const contentFields = ["page", "article", "policy", "job", "dealer", "media", "contact", "press"];
function ProductInputs({ p }: { p?: SaleProduct }) {
  return (
    <>
      <div className="ht-fields">
        {!p && (
          <>
            <Input name="sku" label="Unique SKU" />
            <Select name="category" label="Category" choices={Object.entries(categories)} />
            <Input name="capacity" label="Rating with units" />
            <Input name="capacityValue" label="Capacity value" type="money" min={0.01} />
            <Input name="voltage" label="Voltage" type="money" min={0.01} />
          </>
        )}
        <Input name="name" label="Product name" value={p?.name} />
        <Input name="mrp" type="money" min={0.01} label="MRP (₹)" value={p?.mrp} />
        <Input name="sellingPrice" type="money" min={0.01} label="Estimate (₹)" value={p?.sellingPrice} />
        <Input name="warranty" label="Warranty terms" value={p?.warranty} />
        <Input
          name="warrantyMonths"
          type="number"
          min={0}
          max={600}
          label="Months"
          value={p?.warrantyMonths}
        />
      </div>
      <Input
        name="shortDescription"
        type="note"
        label="Description"
        max={560}
        value={p?.shortDescription}
      />
      <Input name="image" label="Reviewed local image path" value={p?.image} />
      <Input name="imageNote" label="Image caption" optional value={p?.imageNote} />
      <label className="ht-check">
        <input name="inStock" type="checkbox" defaultChecked={p?.inStock} />
        Available for new orders
      </label>
      <div className="ht-stack">
        <h3>Extra checks</h3>
        <p>
          Checks add to the standard exchange and quotation requirements. Every order still needs
          confirmation.
        </p>
        {(["all", ...uses] as const).map((use) => (
          <fieldset key={use} className="ht-actions">
            <legend>{use === "all" ? "All buyers" : use}</legend>
            {checks.map((k) => (
              <label key={k} className="ht-check">
                <input
                  name={use}
                  type="checkbox"
                  defaultChecked={(use === "all" ? p?.rules : p?.useRules?.[use])?.includes(k)}
                  value={k}
                />
                {k}
              </label>
            ))}
          </fieldset>
        ))}
      </div>
    </>
  );
}
function EntryInputs({ v }: { v?: Entry }) {
  const [kind, set] = useState<string>(v?.type || "page");
  return (
    <>
      <div className="ht-fields">
        <Field label="Content type">
          <select name="type" value={kind} onChange={(e) => set(e.target.value)}>
            {(v ? [v.type] : contentFields).map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
        <Input
          name="effective"
          label="Content date"
          type="date"
          value={v?.effective ?? new Date(Date.now() + 19800000).toISOString().slice(0, 10)}
        />
      </div>
      <Input name="title" label="Title" value={v?.title} />
      {kind === "dealer" && (
        <>
          <div className="ht-fields">
            <Input name="pin" label="Verified PIN" value={v?.branch?.pin} />
            <Input name="phone" label="Location phone" type="tel" value={v?.branch?.phone} />
            <Select
              name="branchType"
              label="Services"
              choices={["both", "dealer", "service_center"]}
              value={v?.branch?.type}
            />
            <Input name="hours" label="Verified hours" value={v?.branch?.hours} />
          </div>
          <label className="ht-check">
            <input type="checkbox" required />I verified this listing, its hours and contact details.
          </label>
        </>
      )}
      <Input
        name="summary"
        label={kind === "dealer" ? "Street address" : "Summary"}
        type="note"
        value={v?.summary}
        max={600}
      />
      <Field label="Body" hint="Separate paragraphs with a blank line. Use ## for section headings.">
        <textarea name="body" maxLength={16000} defaultValue={v?.body} rows={12} required />
      </Field>
      <div className="ht-fields">
        <Input name="topic" label="Topic, department or city" optional value={v?.topic} />
        <Input name="author" label="Author, location or phone" optional value={v?.author} />
        <Input name="image" label="Local image path" optional value={v?.image} />
        <Input name="link" label="Internal link or download" optional value={v?.link} />
      </div>
    </>
  );
}
function edit(section: Section, id: string, old: Value | undefined, v: Values, f: FormData) {
  const base = {
    id: old ? id : v.id,
    version: old?.version || 0,
    reason: v.reason,
    published: !!v.published,
  };
  if (section === "content")
    return {
      ...base,
      ...(v.type === "dealer"
        ? { branch: { phone: v.phone, pin: v.pin, hours: v.hours, type: v.branchType } }
        : {}),
      type: v.type,
      title: v.title,
      summary: v.summary,
      body: v.body,
      topic: v.topic,
      author: v.author,
      effective: v.effective,
      image: v.image,
      link: v.link,
    };
  return {
    ...base,
    ...(!old
      ? {
          sku: v.sku,
          category: v.category,
          capacity: v.capacity,
          capacityValue: Number(v.capacityValue),
          voltage: Number(v.voltage),
        }
      : {}),
    name: v.name,
    mrp: Number(v.mrp),
    sellingPrice: Number(v.sellingPrice),
    warranty: v.warranty,
    warrantyMonths: Number(v.warrantyMonths),
    image: v.image,
    imageNote: v.imageNote,
    shortDescription: v.shortDescription,
    inStock: !!v.inStock,
    rules: f.getAll("all"),
    useRules: Object.fromEntries(uses.map((u) => [u, f.getAll(u)])),
  };
}
function Preview({ value: v }: { value: Value }) {
  const [phone, set] = useState(false),
    [use, choose] = useState<Purpose>("retail");
  const extra = "sku" in v ? requirements(v, { ...emptyBasket, purpose: use }, 1) : [];
  return (
    <div className="ht-stack">
      <div className="ht-between">
        <Label>
          {v.published ? "Preview" : "Hidden after publishing"} · v{v.version}
        </Label>
        <div className="ht-inline ht-work-filter">
          <button aria-label="Phone preview" aria-pressed={phone} onClick={() => set(true)}>
            <Smartphone />
          </button>
          <button aria-label="Desktop preview" aria-pressed={!phone} onClick={() => set(false)}>
            <Monitor />
          </button>
        </div>
      </div>
      <div className={"ht-preview" + (phone ? " phone" : "")}>
        {v.image && (
          <div>
            <Image src={v.image} alt="" fill sizes="390px" />
          </div>
        )}
        {"sku" in v ? (
          <article className="ht-stack">
            <Label>{v.sku}</Label>
            <h2>{v.name}</h2>
            <p>{v.shortDescription}</p>
            <Row label="Estimate">{price(v.sellingPrice)}</Row>
            <Row label="Warranty">{v.warranty}</Row>
            <Field label="Preview for">
              <select value={use} onChange={(e) => choose(e.target.value as Purpose)}>
                {uses.map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </Field>
            <p>{extra.join(" + ") || "Standard confirmation"}</p>
            <span className="ht-btn">{!v.published || !v.inStock ? "Unavailable" : actionFor(extra)}</span>
          </article>
        ) : (
          <article className="ht-stack">
            <Label>
              {v.type} · {v.effective}
            </Label>
            <h2>{v.title}</h2>
            <p>{v.summary}</p>
            {v.branch && (
              <p>
                {v.topic} · {v.branch.pin} · {v.branch.phone} · {v.branch.hours}
              </p>
            )}
            <p className="ht-text-lines">{v.body}</p>
            {v.link && (
              <a className="ht-link" href={v.link} target="_blank" rel="noreferrer">
                Check link
              </a>
            )}
          </article>
        )}
      </div>
    </div>
  );
}

function RecordEditor({
  area,
  id,
  old,
  draft,
  done,
  s,
}: {
  area: Section;
  id: string;
  old?: Value;
  draft?: Publication;
  done: (id?: string) => void;
  s: Staff;
}) {
  const canEdit = permitted(s, "editor"),
    canPublish = permitted(s, "publisher");
  const history = useData<{ rows: Publication[] }>(
    old ? "/admin/" + area + "/" + encodeURIComponent(id) + "/history" : null,
  );
  function control(action: string, label: string, source?: number) {
    return (
      <Command
        path={"publications/" + area}
        label={label}
        confirm
        done={() => done()}
        body={(v: Values) => ({ id, action, source, revision: old?.version ?? 0, reason: v.reason })}
      >
        <Input name="reason" label="Reason to proceed" />
      </Command>
    );
  }
  return (
    <div className="ht-stack">
      <div className="ht-between">
        <button className="ht-link" onClick={() => done()}>
          Back to list
        </button>
        <strong>{old || draft ? id : "New record"}</strong>
      </div>
      {draft ? (
        <>
          <div className="ht-box ht-stack">
            <p>
              Proposed by {draft.by} · {dateText(draft.at)}
            </p>
            <p>{draft.reason}</p>
            <Preview value={draft.value} />
          </div>
          {old && (
            <Panel title="Compare current version">
              <Preview value={old} />
            </Panel>
          )}
          <div className="ht-record">
            {canPublish && draft.by !== s.id ? (
              <div className="ht-box">
                {control("publish", draft.value.published ? "Publish draft" : "Archive entry")}
              </div>
            ) : (
              <div className="ht-box">
                <p>Waiting for a separate authorised publisher.</p>
              </div>
            )}
            {canPublish && <div className="ht-box">{control("discard", "Discard draft")}</div>}
          </div>
        </>
      ) : (
        <>
          {old && (
            <Panel title="Current version">
              <Preview value={old} />
            </Panel>
          )}
          {canEdit && (
            <div className="ht-box ht-stack">
              <h2>{old ? "Edit a copy" : "Create draft"}</h2>
              <Command
                path={area}
                label="Save and preview"
                done={(r) => done(r.id)}
                body={(v: Values, f: FormData) => edit(area, id, old, v, f)}
              >
                {!old && (
                  <Input
                    name="id"
                    label="Permanent ID"
                    hint="Use a lowercase slug. Match an existing page slug to override its content."
                  />
                )}
                {area === "catalogue" ? (
                  <ProductInputs p={old as SaleProduct | undefined} />
                ) : (
                  <EntryInputs v={old as Entry | undefined} />
                )}
                <label className="ht-check">
                  <input type="checkbox" name="published" defaultChecked={old?.published ?? true} />
                  Visible after publishing
                </label>
                <Input name="reason" label="Describe this change" type="note" />
              </Command>
            </div>
          )}
        </>
      )}
      {old && (
        <Panel title="Version history">
          <ReadState {...history} />
          {history.data?.rows.map((r) => (
            <Panel title={"Version " + r.value.version + " · " + r.reason} key={r.value.version}>
              <p>
                {r.proposedBy ? `Proposed by ${r.proposedBy} · Published by ${r.by}` : r.by} ·{" "}
                {r.at ? dateText(r.at) : "Catalogue"}
              </p>
              <Preview value={r.value} />
              {!draft &&
                canPublish &&
                r.value.version !== old.version &&
                control("restore", "Restore as a new version", r.value.version)}
            </Panel>
          ))}
          {!history.data?.rows.length && <p>No earlier publications yet.</p>}
        </Panel>
      )}
    </div>
  );
}
export function Publishing({ area, s }: { area: Section; s: Staff }) {
  const [id, choose] = useState(""),
    [term, set] = useState("");
  const canEdit = permitted(s, "editor");
  const q = useData<List>("/admin/" + area);
  const list = q.data?.rows ?? [],
    drafts = q.data?.drafts ?? [];
  const rows = [
    ...drafts.map((d) => d.value),
    ...list.filter((v) => !drafts.some((d) => d.value.id === v.id)),
  ];
  const clean = term.toLowerCase().trim();
  const filtered = rows.filter((v) =>
    [v.id, "title" in v ? v.title : v.name, "sku" in v ? v.sku : v.type]
      .join(" ")
      .toLowerCase()
      .includes(clean),
  );
  return (
    <div className="ht-stack">
      <ReadState {...q} />
      {q.data &&
        (id ? (
          <RecordEditor
            key={id}
            area={area}
            s={s}
            id={id}
            old={list.find((v) => v.id === id)}
            draft={drafts.find((d) => d.value.id === id)}
            done={(next) => {
              choose(next || "");
              q.reload();
            }}
          />
        ) : (
          <>
            <div className="ht-between">
              <input
                value={term}
                onChange={(e) => set(e.target.value)}
                aria-label="Search entries"
                placeholder="Search entries"
              />
              <div className="ht-inline">
                <Reload reload={q.reload} />
                {canEdit && (
                  <button onClick={() => choose("+")} className="ht-btn small">
                    Create draft
                  </button>
                )}
              </div>
            </div>
            <div className="ht-work-list">
              <h2>{area === "catalogue" ? "Retail products" : "Pages and posts"}</h2>
              {!filtered.length && (
                <p>
                  {clean
                    ? "No matches."
                    : "No custom entries. Published changes will replace the corresponding site content."}
                </p>
              )}
              {filtered.map((v) => (
                <button key={v.id} className="ht-record-link" onClick={() => choose(v.id)}>
                  <div>
                    <b>{"sku" in v ? v.name : v.title}</b>
                    <small>
                      {"sku" in v ? v.sku + " · " + price(v.sellingPrice) : v.type + " · " + v.id}
                    </small>
                  </div>
                  <strong>
                    {drafts.some((d) => d.value.id === v.id)
                      ? "Draft"
                      : v.version === 0
                        ? "Base"
                        : v.published
                          ? "Live"
                          : "Archived"}{" "}
                    · v{v.version}
                  </strong>
                  <ChevronRight />
                </button>
              ))}
            </div>
          </>
        ))}
    </div>
  );
}
