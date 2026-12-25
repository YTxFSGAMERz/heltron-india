"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { CheckCircle2, Paperclip, Phone, ArrowRight } from "lucide-react";
import { caseTitles } from "../cases";
import type { Intake } from "../contracts";
import type { SaleProduct } from "../model";
import { Field, Label, Notice, Submit, Go } from "./Parts";
import { useAction, fields, send } from "./http";

type Kind = Intake["kind"];
type Props = {
  kind: Kind;
  title?: string;
  models?: string[];
  summary?: string;
  products?: SaleProduct[];
  job?: string;
  reference?: string;
  quantity?: number;
  button?: string;
  disabled?: boolean;
  simple?: boolean;
};
const labels: Partial<Record<Kind, string>> = {
  callback: "Request a call",
  service: "Open service ticket",
  warranty: "Submit registration",
  application: "Submit application",
  recycling: "Request pickup",
  visit: "Request visit",
  survey: "Request survey",
  fleet: "Request fleet pricing",
  quotation: "Request quotation",
  claim: "Submit claim",
  partner: "Apply for partnership",
  ownership: "Request review",
};
export const todayIST = () => new Date(Date.now() + 19800000).toISOString().slice(0, 10);
export function Enquiry({
  kind: k,
  title,
  models = [],
  summary = "",
  products,
  job = "",
  reference = "",
  quantity,
  button,
  disabled = false,
  simple = false,
}: Props) {
  const [ref, set] = useState(""),
    [progress, stage] = useState("");
  const action = useAction();
  const upload = useRef(
    new Map<File, { identity: string; key: string; reservation?: string; id?: string }>(),
  );
  const formReservation = useRef("");
  const panel = useRef<HTMLDivElement>(null);
  const application = k === "application",
    warranty = k === "warranty",
    askFile = application || warranty || k === "service" || k === "claim";
  const scheduled = k === "press" || k === "visit";
  const business = k === "quotation" || k === "partner" || k === "fleet";
  const needsPin = ["recycling", "survey"].includes(k);
  const needsMessage = [
    "contact",
    "ownership",
    "privacy",
    "service",
    "claim",
    "press",
    "quotation",
    "survey",
    "fleet",
    "return",
    "cancellation",
  ].includes(k);
  const includeRef = ["service", "ownership", "warranty", "return", "cancellation"].includes(k);
  const fullAddress =
    business || ["service", "claim", "survey", "visit", "recycling", "warranty"].includes(k);
  const heading = title || caseTitles[k];
  function focus() {
    requestAnimationFrame(() => {
      panel.current?.focus();
      panel.current?.scrollIntoView({ block: "center" });
    });
  }
  async function fileId(file: File, reservation: string) {
    let cached = upload.current.get(file) || {
      identity: crypto.randomUUID(),
      key: crypto.randomUUID(),
    };
    if (cached.reservation && cached.reservation !== reservation)
      cached = { identity: cached.identity, key: crypto.randomUUID() };
    upload.current.set(file, cached);
    if (cached.id && cached.reservation === reservation) return cached.id;
    if (file.size > 3 * 1024 * 1024 || file.size < 1)
      throw new Error("Each file must be non-empty and no larger than 3 MB.");
    const allowed = application ? ["application/pdf"] : ["application/pdf", "image/jpeg", "image/png"];
    if (!allowed.includes(file.type))
      throw new Error(application ? "Choose a PDF résumé." : "Choose a PDF, JPEG or PNG file.");
    const { id } = await send<{ id: string }>(
      "/files",
      {
        type: file.type,
        size: file.size,
        purpose: k === "claim" ? "service" : k,
        reservation,
      },
      cached.key,
    );
    await send("/files/" + id, file, cached.key, "PUT");
    cached.id = id;
    cached.reservation = reservation;
    return id;
  }
  function submit(form: HTMLFormElement) {
    const v = fields(form);
    const files = Array.from(form.querySelector<HTMLInputElement>('input[type="file"]')?.files ?? []);
    if (files.length > 5) return action.setError("Choose up to five files.");
    if (warranty && !v.reference && !files.length)
      return action.setError("Add a Heltron order reference or upload your proof of purchase.");
    if (k === "claim" && !reference)
      return action.setError("Choose a verified unit in your account to make a claim.");
    const serials =
      v.serials
        ?.split(/[,\n]+/)
        .map((s) => s.trim())
        .filter(Boolean) || [];
    if (
      warranty &&
      (!serials.length ||
        serials.length > 25 ||
        new Set(serials.map((s) => s.toUpperCase())).size !== serials.length)
    )
      return action.setError("Enter 1 to 25 different serial numbers.");
    const data = {
      name: v.name,
      phone: v.phone,
      email: v.email,
      company: v.company,
      city: v.city,
      region: v.region,
      pin: v.pin,
      models: v.model ? [v.model] : models,
      serials,
      date: v.date,
      reference: reference || v.reference || "",
      quantity: quantity || Number(v.quantity || 1),
      message: [summary, v.message].filter(Boolean).join("\n"),
      job,
      kind: k,
      consent: true,
    };
    action.run(
      async (key) => {
        try {
          const reservation = files.length ? formReservation.current || key : key;
          if (files.length) formReservation.current = reservation;
          const ids = [];
          for (const [i, file] of files.entries()) {
            stage("Uploading file " + (i + 1) + " of " + files.length + "…");
            ids.push(await fileId(file, reservation));
          }
          stage("Saving…");
          const response = await send<{ ref: string }>(
            application ? "/applications" : "/enquiries",
            { ...data, files: ids },
            reservation,
          );
          set(response.ref);
          upload.current.clear();
          formReservation.current = "";
          focus();
        } finally {
          stage("");
        }
      },
      [
        data,
        files.map((f) => {
          if (!upload.current.has(f))
            upload.current.set(f, { identity: crypto.randomUUID(), key: crypto.randomUUID() });
          return upload.current.get(f)?.identity;
        }),
      ],
    );
  }
  if (ref)
    return (
      <div className="ht-box ht-stack ht-success" role="status" tabIndex={-1} ref={panel}>
        <CheckCircle2 size={34} />
        <Label>Request received</Label>
        <h2>{ref}</h2>
        <p>
          Keep this reference for follow-up.{" "}
          {scheduled || k === "survey" || k === "recycling"
            ? "Heltron will contact you to confirm timing. No appointment has been booked."
            : warranty
              ? "The team will check each unit and the purchase evidence before confirming coverage."
              : application
                ? "The recruitment team will review your application."
                : "Heltron will review your request and contact you."}
        </p>
        {["service", "warranty", "claim"].includes(k) && (
          <Go href={warranty ? "/account/warranties" : "/account/service"} kind="outline">
            Check linked records
          </Go>
        )}
        <button
          className="ht-link"
          onClick={() => {
            set("");
            focus();
          }}
        >
          Start another request <ArrowRight />
        </button>
      </div>
    );
  return (
    <div ref={panel} tabIndex={-1} className={"ht-enquiry ht-stack" + (simple ? "" : " ht-box")}>
      <div className="ht-stack">
        <Label>Heltron India</Label>
        <h2>{heading}</h2>
        {summary && <p className="ht-summary-text">{summary}</p>}
      </div>
      <form
        className="ht-stack"
        onSubmit={(e) => {
          e.preventDefault();
          submit(e.currentTarget);
        }}
      >
        <fieldset className="ht-fields" disabled={action.pending}>
          <Field label="Full name">
            <input name="name" autoComplete="name" required maxLength={100} />
          </Field>
          <Field label="Mobile number" hint="10 digits, with or without +91">
            <input
              name="phone"
              autoComplete="tel"
              type="tel"
              inputMode="tel"
              pattern="(?:\+91[ ]?)?[6-9][0-9]{9}"
              maxLength={14}
              required
            />
          </Field>
          {k !== "callback" && (
            <Field
              label={application ? "Email" : "Email (optional)"}
              wide={!business && !fullAddress && !application}
            >
              <input
                type="email"
                name="email"
                autoComplete="email"
                required={application}
                maxLength={254}
              />
            </Field>
          )}
          {business && (
            <Field label={k === "partner" ? "Business name" : "Company (optional)"}>
              <input
                name="company"
                autoComplete="organization"
                required={k === "partner"}
                maxLength={150}
              />
            </Field>
          )}
          {(fullAddress || application) && (
            <Field label="City">
              <input name="city" autoComplete="address-level2" maxLength={90} required />
            </Field>
          )}
          {fullAddress && (
            <Field label={needsPin ? "Site PIN code" : "PIN code (optional)"}>
              <input
                name="pin"
                autoComplete="postal-code"
                required={needsPin}
                inputMode="numeric"
                pattern="[1-9][0-9]{5}"
                maxLength={6}
              />
            </Field>
          )}
          {k === "partner" && (
            <Field label="State or union territory">
              <input name="region" autoComplete="address-level1" required maxLength={90} />
            </Field>
          )}
          {(warranty || scheduled) && (
            <Field
              label={
                warranty
                  ? "Purchase date"
                  : k === "press"
                    ? "Editorial deadline"
                    : "Preferred visit date"
              }
            >
              <input
                name="date"
                type="date"
                required
                min={scheduled ? todayIST() : undefined}
                max={warranty ? todayIST() : undefined}
              />
            </Field>
          )}
          {warranty && (
            <Field label="Model">
              <select name="model" required defaultValue="">
                <option value="" disabled>
                  Select a model
                </option>
                {products?.map((p) => (
                  <option value={p.id} key={p.id}>
                    {p.sku} · {p.capacity}
                  </option>
                ))}
              </select>
            </Field>
          )}
          {warranty && (
            <Field
              label="Serial numbers"
              wide
              hint="One per line, up to 25 units of the same model. Use another request for a different model."
            >
              <textarea name="serials" required maxLength={2200} />
            </Field>
          )}
          {includeRef && !reference && (
            <Field
              label={
                warranty
                  ? "Order reference (or attach dealer proof)"
                  : k === "service"
                    ? "Order or service reference (optional)"
                    : "Order or case reference"
              }
              wide
            >
              <input name="reference" required={!warranty && k !== "service"} maxLength={100} />
            </Field>
          )}
          {k !== "callback" && (
            <Field
              label={
                needsMessage
                  ? k === "service" || k === "claim"
                    ? "Describe the issue"
                    : k === "ownership"
                      ? "Account ID and details"
                      : "Details"
                  : "Additional information (optional)"
              }
              wide
              hint="Please leave out passwords, bank details and one-time codes."
            >
              <textarea
                name="message"
                required={needsMessage && !summary}
                maxLength={Math.max(1, 2398 - summary.length)}
              />
            </Field>
          )}
          {askFile && process.env.NEXT_PUBLIC_HELTRON_FILES_DISABLED === "true" && (
            <p>
              {application
                ? "Online résumé uploads are unavailable. Contact Heltron about this role."
                : warranty
                  ? "Enter your Heltron order reference. For help with a purchase receipt, call Heltron."
                  : "Heltron can request supporting documents during follow-up."}{" "}
              <a className="ht-inline-link" href="tel:+917975319194">
                Call Heltron
              </a>
            </p>
          )}
          {askFile && process.env.NEXT_PUBLIC_HELTRON_FILES_DISABLED !== "true" && (
            <Field
              wide
              label={
                application
                  ? "Résumé (PDF)"
                  : warranty
                    ? "Purchase proof"
                    : "Supporting files (optional)"
              }
              hint={
                (application ? "One PDF" : "Up to five PDF, PNG or JPEG files") +
                " · 3 MB per file. Files stay private during review."
              }
            >
              <span className="ht-upload">
                <Paperclip />
                <input
                  name="files"
                  type="file"
                  accept={application ? "application/pdf" : "application/pdf,image/png,image/jpeg"}
                  required={application}
                  multiple={!application}
                />
              </span>
            </Field>
          )}
        </fieldset>
        <label className="ht-check">
          <input required name="consent" type="checkbox" />
          <span>
            I agree that Heltron can use these details to handle this request and contact me about it.{" "}
            <Link href="/privacy-policy" className="ht-inline-link" target="_blank">
              Privacy policy
            </Link>
          </span>
        </label>
        <Notice error>{action.error}</Notice>
        {action.error && (
          <a className="ht-link" href="tel:+917975319194">
            <Phone />
            Call Heltron
          </a>
        )}
        <Submit
          pending={action.pending}
          disabled={
            disabled || (application && process.env.NEXT_PUBLIC_HELTRON_FILES_DISABLED === "true")
          }
        >
          {action.pending ? progress || "Saving…" : button || labels[k] || "Send request"}
        </Submit>
      </form>
    </div>
  );
}
