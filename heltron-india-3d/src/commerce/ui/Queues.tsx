"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ChevronRight, Download } from "lucide-react";
import { money, dateText, permitted, roles, type Staff, type Area, type Role } from "../model";
import { caseTitles, steps, type CaseRow } from "../cases";
import type { Intake } from "../contracts";
import { useData, get, useAction } from "./http";
import { Label, Notice, Row, Field } from "./Parts";
import {
  Command,
  Input,
  Paging,
  Panel,
  ReadState,
  Reload,
  Search,
  Ownership,
  paise,
  type Values,
} from "./StaffParts";

type CaseDetails = {
  row: CaseRow;
  details: Intake;
  history: { status: string; reason: string; next: string; at: number; by: string }[];
  files: { id: string; state: string }[];
};
function CaseDesk({ view, done }: { view: CaseDetails; done: () => void }) {
  const { row: r, details: d, history, files } = view;
  const choices = steps(r.kind, r.status);
  const [step, change] = useState(choices[0]);
  return (
    <div className="ht-record">
      <div className="ht-stack">
        <div className="ht-box ht-stack">
          <Label>{r.ref}</Label>
          <h2>{caseTitles[r.kind]}</h2>
          <small>{dateText(r.createdAt)} IST</small>
          <h3>{d.name}</h3>
          <a className="ht-link" href={"tel:+91" + d.phone}>
            {d.phone}
          </a>
          {d.email && <a href={"mailto:" + d.email}>{d.email}</a>}
          {d.company && <p>{d.company}</p>}
          <p>{[d.city, d.region, d.pin].filter(Boolean).join(" · ")}</p>
          {d.job && <Row label="Role">{d.job}</Row>}
          {d.date && <Row label="Date supplied">{d.date}</Row>}
          {d.models.length > 0 && (
            <Row label="Equipment">
              {d.models.join(", ")} · {d.quantity} units
            </Row>
          )}
          {d.serials.length > 0 && <Row label="Serials">{d.serials.join(", ")}</Row>}
          {d.reference && <Row label="Reference">{d.reference}</Row>}
          {d.message && <p className="ht-text-lines">{d.message}</p>}
          {files.map((f, i) =>
            f.state === "clean" ? (
              <a className="ht-link" download key={f.id} href={"/api/admin/files/" + f.id}>
                <Download /> Download file {i + 1}
              </a>
            ) : (
              <p key={f.id}>
                File {i + 1} · {f.state}
              </p>
            ),
          )}
        </div>
        <Panel title="Case history" open>
          {history.length ? (
            history.map((h, i) => (
              <div key={i}>
                <strong>
                  {h.status} · {h.by}
                </strong>
                <p>{h.reason}</p>
                <p>{h.next}</p>
                <small>{dateText(h.at)}</small>
              </div>
            ))
          ) : (
            <p>Request received. No updates yet.</p>
          )}
        </Panel>
      </div>
      <div className="ht-stack">
        <div className="ht-box ht-stack">
          <span className="ht-tag">{r.status}</span>
          <h3>{r.next}</h3>
          {r.visit && <Row label="Appointment">{r.visit}</Row>}
          {!!r.quote && <Row label="Quote">{money(r.quote)}</Row>}
          {r.certificate && <Row label="Collection reference">{r.certificate}</Row>}
          <Command
            key={r.version}
            path={"cases/" + r.id + "/events"}
            label="Record update"
            confirm={["declined", "verified", "resolved"].includes(step)}
            done={done}
            body={(v: Values) => ({
              version: r.version,
              status: step,
              reason: v.reason,
              next: v.next,
              visit: v.visit || "",
              quote: paise(v.quote || "0"),
              certificate: v.certificate || "",
            })}
          >
            <Field label="Next status">
              <select value={step} onChange={(e) => change(e.target.value)}>
                {choices.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
            {step === "scheduled" && <Input name="visit" label="Agreed appointment (IST)" />}
            {["quotation", "survey", "fleet"].includes(r.kind) && (
              <Input name="quote" type="money" label="Quoted amount (₹)" optional />
            )}
            {step === "collected" && <Input name="certificate" label="Verified collection reference" />}
            <Input name="reason" label="Internal notes and reason" type="note" />
            <Input name="next" label="Customer update and next step" type="note" max={250} />
          </Command>
        </div>
        {r.role === "service" && (
          <Ownership id={r.id} type="case" version={r.version} customer={r.customerId} done={done} />
        )}
      </div>
    </div>
  );
}

export function Cases({ s, area, caseId }: { s: Staff; area: Area; caseId: string }) {
  const params = useSearchParams();
  const allowed: Role[] =
    area === "enquiries"
      ? (["enquiries", "partners"] as Role[]).filter((r) => permitted(s, r))
      : area === "quotes"
        ? ["sales"]
        : area === "service"
          ? ["service"]
          : ["recruitment"];
  const [chosen, select] = useState(params.get("role") || ""),
    [after, move] = useState(""),
    [search, find] = useState("");
  const role = allowed.find((r) => r === chosen) || allowed[0];
  const list = useData<{ rows: CaseRow[]; after: string }>(
    caseId ? null : "/admin/cases?role=" + role + "&after=" + after + "&q=" + encodeURIComponent(search),
  );
  const view = useData<CaseDetails>(caseId ? "/admin/cases/" + encodeURIComponent(caseId) : null);
  if (caseId)
    return (
      <div className="ht-stack">
        <div className="ht-between">
          <Link className="ht-link" href={"/admin/" + area + "?role=" + role}>
            Back to queue
          </Link>
          <Reload reload={view.reload} />
        </div>
        <ReadState {...view} />
        {view.data && <CaseDesk key={caseId + view.data.row.version} view={view.data} done={view.reload} />}
      </div>
    );
  return (
    <div className="ht-stack">
      {allowed.length > 1 && (
        <div className="ht-actions ht-work-filter">
          {allowed.map((r) => (
            <button
              key={r}
              aria-pressed={role === r}
              onClick={() => {
                select(r);
                move("");
                find("");
              }}
            >
              {r === "partners" ? "Partners" : "General"}
            </button>
          ))}
        </div>
      )}
      <div className="ht-between">
        <Search
          key={role}
          label="Request reference"
          submit={(v) => {
            find(v);
            move("");
          }}
        />
        <Reload reload={list.reload} />
      </div>
      <ReadState {...list} />
      {list.data && (
        <div className="ht-work-list">
          <h2>Requests</h2>
          {!list.data.rows.length && <p>No matching requests.</p>}
          {list.data.rows.map((r) => (
            <Link
              key={r.id}
              className="ht-record-link"
              href={"/admin/" + area + "?case=" + r.id + "&role=" + role}
            >
              <div>
                <b>{caseTitles[r.kind]}</b>
                <small>
                  {r.ref} · {dateText(r.updatedAt)}
                </small>
              </div>
              <b>{r.status}</b>
              <ChevronRight />
            </Link>
          ))}
          <Paging after={after} move={move} next={list.data.after} />
        </div>
      )}
    </div>
  );
}

export function Customers() {
  const [id, choose] = useState("");
  const data = useData<{ rows: { id: string; phone: string; verifiedAt: number }[] }>(
    id ? "/admin/customers?id=" + encodeURIComponent(id) : null,
  );
  return (
    <div className="ht-box ht-stack">
      <h2>Verify an account</h2>
      <p>
        Ask the customer for the account ID shown in My account. Verify ownership separately, then open the
        order or service case to update access.
      </p>
      <Search label="Account ID" submit={choose} />
      <ReadState {...data} />
      {data.data?.rows.map((c) => (
        <div key={c.id}>
          <Row label="Account">{c.id}</Row>
          <Row label="Mobile">{c.phone}</Row>
          <Row label="Verified">{dateText(c.verifiedAt)} IST</Row>
        </div>
      ))}
      {data.data && !data.data.rows.length && <p>No matching account.</p>}
    </div>
  );
}

const reportFields = {
  confirmed: "First confirmations",
  cancelled: "Since cancelled",
  ordersTotal: "Confirmed value",
  outstanding: "Still outstanding",
  received: "Receipts",
  repaid: "Refunds sent",
  net: "Net receipts",
  payments: "Payments verified",
  refunds: "Refunds sent, count",
  service: "Service requests",
  unresolved: "Still unresolved",
  firstResponse: "Mean first response (min)",
  open: "Open work now",
  overdue: "Overdue holds now",
};
type Report = { report: Record<keyof typeof reportFields, number | null> & { date: string } };
export function Reports() {
  const [date, set] = useState(new Date(Date.now() + 19800000).toISOString().slice(0, 10));
  const path = "/admin/reports?date=" + date;
  const q = useData<Report>(date ? path : null),
    action = useAction();
  const r = q.data?.report;
  const keys = Object.keys(reportFields) as (keyof typeof reportFields)[];
  function exportReport() {
    action.run(async () => {
      const { report } = await get<Report>(path + "&export=true");
      const text = [
        "date_ist," +
          keys
            .map(
              (k) =>
                k +
                (["received", "repaid", "net", "ordersTotal", "outstanding"].includes(k) ? "_paise" : ""),
            )
            .join(","),
        report.date + "," + keys.map((k) => report[k] ?? "").join(","),
      ].join("\r\n");
      const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = "heltron-" + date + ".csv";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    });
  }
  return (
    <div className="ht-stack">
      <div className="ht-between">
        <Field label="Business date (IST)">
          <input type="date" value={date} onChange={(e) => set(e.target.value)} />
        </Field>
        <div className="ht-inline">
          <Reload reload={q.reload} />
          <button
            type="button"
            className="ht-btn black small"
            onClick={exportReport}
            disabled={!r || action.pending}
          >
            Export CSV <Download />
          </button>
        </div>
      </div>
      <ReadState {...q} />
      <Notice error>{action.error}</Notice>
      {r && (
        <div className="ht-stats">
          {keys.map((k) => (
            <div key={k}>
              <span>{reportFields[k]}</span>
              <b>
                {r[k] === null
                  ? "—"
                  : ["received", "repaid", "net", "ordersTotal", "outstanding"].includes(k)
                    ? money(r[k])
                    : r[k]}
              </b>
            </div>
          ))}
        </div>
      )}
      <p>
        Order and service counts follow the date of first confirmation or intake. Receipt and refund totals
        use the date money was verified. CSV money fields are in paise.
      </p>
    </div>
  );
}

function Permissions({ s, done }: { s?: Staff; done: () => void }) {
  const [id, set] = useState(s?.id || "");
  return (
    <Panel
      title={
        s ? s.name + " · " + (s.active ? s.roles.join(", ") : "Access disabled") : "Grant staff access"
      }
    >
      <Command
        path={"staff/" + encodeURIComponent(id) + "/permissions"}
        label="Save permissions"
        confirm
        done={done}
        body={(v: Values, f: FormData) => ({
          version: s?.version ?? 0,
          name: v.name,
          active: !!v.active,
          roles: f.getAll("roles"),
          reason: v.reason,
        })}
      >
        {s ? (
          <code>{s.id}</code>
        ) : (
          <Field
            label="Verified Firebase staff UID"
            hint="Enrol the staff member and their second factor before granting access."
          >
            <input
              required
              value={id}
              onChange={(e) => set(e.target.value.trim())}
              pattern="[a-zA-Z0-9][a-zA-Z0-9_\\-]{0,116}"
            />
          </Field>
        )}
        <Input name="name" label="Display name" value={s?.name} />
        <fieldset className="ht-fields">
          <legend>Roles</legend>
          {roles.map((r) => (
            <label className="ht-check" key={r}>
              <input name="roles" type="checkbox" value={r} defaultChecked={s?.roles.includes(r)} />
              {r}
            </label>
          ))}
        </fieldset>
        <label className="ht-check">
          <input type="checkbox" name="active" defaultChecked={s?.active ?? false} />
          Enable access
        </label>
        <Input name="reason" label="Reason for change" />
      </Command>
    </Panel>
  );
}

export function SettingsView() {
  const [after, move] = useState("");
  const staff = useData<{ rows: Staff[] }>("/admin/staff");
  const history = useData<{
    rows: { type: string; ref: string; detail: string; by: string; time: number }[];
    after: string;
  }>("/admin/audit?after=" + after);
  return (
    <div className="ht-stack">
      <div className="ht-between">
        <h2>Access and roles</h2>
        <Reload reload={staff.reload} />
      </div>
      <p>
        Owner access includes every area. Use the narrowest role needed. Access changes and exports require
        a recent sign-in.
      </p>
      <ReadState {...staff} />
      {staff.data?.rows.map((s) => (
        <Permissions key={s.id + s.version} s={s} done={staff.reload} />
      ))}
      <Permissions key={"new-" + staff.data?.rows.length} done={staff.reload} />
      <Panel title="Audit log">
        <ReadState {...history} />
        {history.data?.rows.map((r, i) => (
          <div key={i} className="ht-audit">
            <b>
              {r.ref} · {r.type}
            </b>
            <p>{r.detail}</p>
            <small>
              {dateText(r.time)} IST · {r.by}
            </small>
          </div>
        ))}
        <Paging after={after} next={history.data?.after} move={move} />
      </Panel>
    </div>
  );
}
