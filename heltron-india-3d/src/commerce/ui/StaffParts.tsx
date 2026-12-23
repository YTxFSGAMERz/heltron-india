"use client";
import { useState, type ReactNode } from "react";
import { RefreshCw, ChevronRight } from "lucide-react";
import { fields, send, useAction, type ApiError } from "./http";
import { Field, Notice, Busy, Submit } from "./Parts";
export type Reply = { id?: string; ref?: string; path?: string; version?: number };
export type Values = Record<string, string>;
export function Command({
  path,
  label,
  children,
  body,
  done,
  plain = false,
  confirm = false,
}: {
  path: string;
  label: string;
  children?: ReactNode;
  body: ((v: Values, form: FormData) => object) | object;
  done: (r: Reply) => void;
  plain?: boolean;
  confirm?: boolean;
}) {
  const f = useAction();
  const [sent, show] = useState(false);
  return (
    <form
      className={plain ? "ht-actions" : "ht-stack ht-command"}
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        if (
          confirm &&
          !window.confirm(label + "? Check the reference and current amount before continuing.")
        )
          return;
        const d = typeof body === "function" ? body(fields(form), new FormData(form)) : body;
        show(false);
        f.run(async (k) => {
          const result = await send<Reply>("/admin/" + path, d, k);
          show(true);
          done(result);
        }, d);
      }}
    >
      {children}
      <Notice error>{f.error}</Notice>
      {sent && !plain && <Notice>Saved</Notice>}
      <Submit pending={f.pending}>{label}</Submit>
    </form>
  );
}
export function Input({
  name,
  label,
  type = "text",
  value,
  optional = false,
  hint,
  max,
  min,
}: {
  name: string;
  label: string;
  type?: string;
  value?: string | number;
  optional?: boolean;
  hint?: string;
  max?: number;
  min?: number;
}) {
  return (
    <Field label={label} hint={hint}>
      {type === "note" ? (
        <textarea name={name} maxLength={max ?? 800} required={!optional} defaultValue={value} />
      ) : (
        <input
          name={name}
          type={type === "money" ? "number" : type}
          step={type === "money" ? "0.01" : undefined}
          min={min ?? (type === "money" ? 0 : undefined)}
          max={type === "number" ? max : undefined}
          maxLength={type === "text" ? max : undefined}
          required={!optional}
          defaultValue={value}
        />
      )}
    </Field>
  );
}
export function Select({
  label,
  name,
  choices,
  value,
}: {
  label: string;
  name: string;
  choices: (string | [string, string])[];
  value?: string;
}) {
  return (
    <Field label={label}>
      <select name={name} defaultValue={value} required>
        {choices.map((v) =>
          Array.isArray(v) ? (
            <option key={v[0]} value={v[0]}>
              {v[1]}
            </option>
          ) : (
            <option key={v}>{v}</option>
          ),
        )}
      </select>
    </Field>
  );
}
export function ReadState({
  busy,
  error,
  reload,
}: {
  busy: boolean;
  error?: ApiError;
  reload: () => void;
}) {
  return error ? (
    <Notice error>
      {error.message}{" "}
      <button type="button" className="ht-link" onClick={reload}>
        Retry
      </button>
    </Notice>
  ) : busy ? (
    <Busy />
  ) : null;
}
export function Paging({ next, after, move }: { next?: string; after: string; move: (p: string) => void }) {
  return (
    <div className="ht-between">
      {after && (
        <button className="ht-link" onClick={() => move("")}>
          First page
        </button>
      )}
      {next && (
        <button className="ht-link" onClick={() => move(next)}>
          Next page <ChevronRight />
        </button>
      )}
    </div>
  );
}
export function Reload({ reload }: { reload: () => void }) {
  return (
    <button type="button" className="ht-icon" aria-label="Refresh records" onClick={reload}>
      <RefreshCw />
    </button>
  );
}
export function Panel({
  title,
  children,
  open = false,
}: {
  title: string;
  children: ReactNode;
  open?: boolean;
}) {
  return (
    <details className="ht-panel" open={open}>
      <summary>
        {title}
        <ChevronRight />
      </summary>
      <div className="ht-stack">{children}</div>
    </details>
  );
}
export const paise = (s: string) => Math.round(Number(s) * 100);
export const dateTime = (s: string) => Date.parse(s + ":00+05:30");
export function Search({
  label,
  submit,
  initial = "",
}: {
  label: string;
  submit: (value: string) => void;
  initial?: string;
}) {
  return (
    <form
      className="ht-actions ht-search-staff"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        submit(fields(e.currentTarget).q);
      }}
    >
      <input name="q" aria-label={label} placeholder={label} defaultValue={initial} maxLength={117} />
      <button className="ht-btn small black">Find</button>
    </form>
  );
}
export function Ownership({
  id,
  type,
  version,
  customer,
  done,
}: {
  id: string;
  type: "order" | "case";
  version: number;
  customer: string;
  done: () => void;
}) {
  return (
    <Panel title="Review account access">
      <p>{customer ? "Linked account · " + customer : "No account linked"}</p>
      <Command
        path={"customer-links/" + id + "/review"}
        label="Update access"
        confirm
        body={(v: Values) => ({ version, type, customer: v.customer, reason: v.reason, verified: true })}
        done={done}
      >
        <Input
          label="Verified account ID"
          name="customer"
          hint="Leave blank to unlink. Check identity independently of the mobile number."
          optional
        />
        <Input name="reason" label="Reason for this change" />
        <label className="ht-check">
          <input type="checkbox" required />I verified ownership and permission to change access.
        </label>
      </Command>
    </Panel>
  );
}
export function CopyText({ value, label }: { value: string; label: string }) {
  const [notice, set] = useState("");
  return (
    <div className="ht-stack">
      <Field label={label}>
        <textarea
          value={value}
          onFocus={(e) => e.currentTarget.select()}
          readOnly
          rows={value.length > 200 ? 7 : 3}
        />
      </Field>
      <div className="ht-inline">
        <button
          className="ht-btn small outline"
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(value);
              set("Copied");
            } catch {
              set("Select the text to copy it manually.");
            }
          }}
        >
          Copy
        </button>
        <span role="status">{notice}</span>
      </div>
    </div>
  );
}
