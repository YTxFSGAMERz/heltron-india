"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowRight,
  Boxes,
  ChartNoAxesCombined,
  ChevronRight,
  ClipboardList,
  Clock3,
  ContactRound,
  FilePenLine,
  HandCoins,
  Headphones,
  Inbox,
  LogOut,
  Menu,
  PackageCheck,
  PhoneCall,
  ReceiptText,
  Settings,
  Truck,
  UsersRound,
  X,
} from "lucide-react";
import { areas, dateText, permitted, type Area, type Staff, type Task } from "../model";
import { Login, logout } from "./Login";
import { useData, useAction } from "./http";
import { Mark, Label, Notice, Busy, Go } from "./Parts";
import { Command, Input, Paging, ReadState, Reload, Select, dateTime } from "./StaffParts";
import { Sales, Inventory } from "./Sales";
import { Cases, Customers, Reports, SettingsView } from "./Queues";
import { Publishing } from "./Publishing";

const icons = {
  daily: Activity,
  orders: ClipboardList,
  customers: ContactRound,
  quotes: ReceiptText,
  catalogue: Boxes,
  inventory: PackageCheck,
  payments: HandCoins,
  fulfilment: Truck,
  service: Headphones,
  enquiries: Inbox,
  recruitment: UsersRound,
  content: FilePenLine,
  reports: ChartNoAxesCombined,
  settings: Settings,
};
const path = (a: string) => (a === "daily" ? "/admin" : "/admin/" + a);
function nav(s: Staff) {
  return (Object.keys(areas) as Area[]).filter((k) => permitted(s, ...areas[k][1]));
}
function age(at: number, now: number) {
  const min = Math.max(0, Math.round((now - at) / 60000));
  return min < 60
    ? min + " min"
    : min < 1440
      ? Math.floor(min / 60) + " h " + (min % 60) + " min"
      : Math.floor(min / 1440) + " d";
}
function target(t: Task, s: Staff) {
  const records: Record<string, string> = {
    service: "service",
    partners: "enquiries",
    recruitment: "recruitment",
    inventory: "inventory",
    finance: "payments",
    dispatch: "fulfilment",
    sales: "quotes",
  };
  const section = t.target === "order" && permitted(s, "sales") ? "orders" : records[t.role] || "enquiries";
  return (
    "/admin/" +
    section +
    "?" +
    (t.target === "order" ? "order" : "case") +
    "=" +
    t.source +
    "&role=" +
    t.role
  );
}
function Daily({ s }: { s: Staff }) {
  const [after, move] = useState(""),
    [filter, setFilter] = useState("all"),
    [closed, show] = useState(false),
    [id, setId] = useState(""),
    [now, tick] = useState(Date.now());
  const q = useData<{ rows: Task[]; staff: Staff[]; after: string }>(
    "/admin/tasks?closed=" + closed + (after ? "&after=" + after : ""),
  );
  useEffect(() => {
    const interval = setInterval(() => tick(Date.now()), 30000);
    return () => clearInterval(interval);
  }, []);
  const due = (t: Task) => t.due > 0 && t.due <= now && t.open;
  const rows = (q.data?.rows ?? [])
    .filter(
      (t) =>
        filter === "all" ||
        (filter === "mine" ? t.owner === s.id : filter === "overdue" ? due(t) : !t.owner),
    )
    .sort(
      (a, b) => Number(due(b)) - Number(due(a)) || (due(a) ? a.due - b.due : a.createdAt - b.createdAt),
    );
  const selected = rows.find((t) => t.id === id) || rows[0];
  const panel = useRef<HTMLElement>(null),
    active = useRef<HTMLButtonElement | null>(null);
  const reload = () => {
    q.reload();
    tick(Date.now());
  };
  return (
    <>
      <div className="ht-between ht-work-filter">
        <div className="ht-actions">
          {[
            ["all", "All work"],
            ["mine", "Assigned to me"],
            ["unassigned", "Unassigned"],
            ["overdue", "Overdue"],
          ].map(([key, title]) => (
            <button
              key={key}
              aria-pressed={filter === key}
              onClick={() => {
                setFilter(key);
                setId("");
              }}
            >
              {title}
            </button>
          ))}
        </div>
        <div className="ht-inline">
          <label className="ht-check">
            <input
              type="checkbox"
              checked={closed}
              onChange={(e) => {
                show(e.target.checked);
                move("");
                setId("");
                setFilter("all");
              }}
            />
            Completed
          </label>
          <Reload reload={reload} />
        </div>
      </div>
      <ReadState {...q} />
      {q.data &&
        !q.error &&
        (rows.length ? (
          <div className={"ht-work-grid" + (id ? " has-detail" : "")}>
            <div className="ht-work-list">
              <div className="ht-between">
                <h2>{closed ? "Recently completed" : "Needs attention"}</h2>
                <span className="ht-tag">{rows.length} shown</span>
              </div>
              {rows.map((t) => {
                const Icon =
                  t.kind === "callback"
                    ? PhoneCall
                    : t.kind === "hold"
                      ? Clock3
                      : t.kind === "delivery"
                        ? Truck
                        : t.role === "service"
                          ? Headphones
                          : ReceiptText;
                return (
                  <button
                    key={t.id}
                    aria-pressed={t.id === selected.id}
                    className="ht-task"
                    onClick={(e) => {
                      setId(t.id);
                      active.current = e.currentTarget;
                      requestAnimationFrame(() => panel.current?.focus());
                    }}
                  >
                    <span>
                      <Icon />
                    </span>
                    <div>
                      <b>{t.next}</b>
                      <small>
                        {t.ref} · {t.ownerName || "Unassigned"}
                      </small>
                    </div>
                    <div>
                      <b className={due(t) ? "late" : ""}>{due(t) ? "Overdue" : age(t.createdAt, now)}</b>
                      <small>{t.kind}</small>
                    </div>
                    <ChevronRight />
                  </button>
                );
              })}
              <Paging after={after} next={q.data.after} move={move} />
            </div>
            <aside tabIndex={-1} ref={panel} className="ht-task-detail" key={selected.id}>
              <button
                className="ht-link ht-back"
                onClick={() => {
                  setId("");
                  requestAnimationFrame(() => active.current?.focus());
                }}
              >
                Back to queue
              </button>
              <div className="ht-task-top">
                <Label>{selected.ref}</Label>
                <h2>{selected.next}</h2>
              </div>
              <div className="ht-stack">
                <div>
                  <span className="ht-muted">Owner</span>
                  <h3>{selected.ownerName || "Unassigned"}</h3>
                </div>
                <div>
                  <span className="ht-muted">Received</span>
                  <p>{dateText(selected.createdAt)} IST</p>
                  {!!selected.due && (
                    <p className={due(selected) ? "late" : ""}>Review {dateText(selected.due)} IST</p>
                  )}
                </div>
                <Go href={target(selected, s)} kind="black">
                  Open {selected.target}
                </Go>
                {!selected.owner && selected.open && (
                  <Command
                    label="Claim task"
                    path={"tasks/" + selected.id + "/claim"}
                    done={reload}
                    body={{ version: selected.version, action: "claim" }}
                  />
                )}
                <Command
                  label="Update task"
                  path={"tasks/" + selected.id + "/update"}
                  done={() => {
                    reload();
                    setId("");
                  }}
                  body={(v: Record<string, string>) => ({
                    version: selected.version,
                    action: v.action,
                    note: v.note,
                    ...(v.action === "assign" ? { owner: v.owner } : {}),
                    ...(v.action === "followup" ? { due: dateTime(v.due) } : {}),
                  })}
                >
                  <Select
                    name="action"
                    label="Action"
                    choices={
                      closed
                        ? [["reopen", "Reopen"]]
                        : [
                            ["assign", "Assign or transfer"],
                            ["followup", "Set a follow-up"],
                            ["complete", "Complete task"],
                          ]
                    }
                  />
                  {selected.open && (
                    <>
                      <Select
                        name="owner"
                        label="Assign to"
                        value={s.id}
                        choices={q.data.staff.map((x) => [x.id, x.name])}
                      />
                      <Input label="Follow-up time (IST)" type="datetime-local" name="due" optional />
                    </>
                  )}
                  <Input label="Note or transfer reason" name="note" />
                </Command>
              </div>
            </aside>
          </div>
        ) : (
          <div className="ht-box">
            <h2>{filter === "all" ? "No work in this queue" : "No matching tasks"}</h2>
            <p>Refresh to check for new requests.</p>
            <Paging after={after} move={move} next={q.data.after} />
          </div>
        ))}
    </>
  );
}
export function Admin({ area }: { area: Area }) {
  const auth = useData<{ staff: Staff }>("/admin/me"),
    action = useAction();
  const params = useSearchParams(),
    s = auth.data?.staff;
  const menu = useRef<HTMLDialogElement>(null);
  if (!s)
    return auth.busy ? (
      <div className="ht-wrap ht-section">
        <Busy>Checking staff access…</Busy>
      </div>
    ) : (
      <main className="ht-admin-login">
        {auth.error?.status === 401 ? (
          <Login staff onDone={auth.reload} />
        ) : (
          <section className="ht-wrap ht-section ht-stack">
            <Mark />
            <h1 className="ht-display">{auth.error?.status === 404 ? "Staff access is closed" : "Staff access is unavailable"}</h1>
            {auth.error?.status !== 404 && <button type="button" className="ht-btn" onClick={auth.reload}>Try again</button>}
            <Link href="/account" className="ht-link">Customer account <ArrowRight /></Link>
          </section>
        )}
      </main>
    );
  const permittedAreas = nav(s),
    ok = permittedAreas.includes(area);
  const links = (
    <nav aria-label="Staff tools">
      {permittedAreas.map((k) => {
        const Icon = icons[k];
        return (
          <Link
            key={k}
            href={path(k)}
            aria-current={k === area ? "page" : undefined}
            onClick={() => menu.current?.close()}
          >
            <Icon />
            {areas[k][0]}
          </Link>
        );
      })}
    </nav>
  );
  const order = params.get("order") || "",
    caseId = params.get("case") || "";
  return (
    <>
      <header className="ht-ops-header">
        <button
          className="ht-icon ht-side-toggle"
          onClick={() => menu.current?.showModal()}
          aria-label="Staff menu"
        >
          <Menu />
        </button>
        <div className="ht-ops-brand">
          <svg aria-hidden viewBox="0 0 245 70" preserveAspectRatio="none">
            <path d="M0 0H245C205 0 159 70 35 70H0Z" />
            <path d="M72 70C168 59 205 4 245 0C206 6 183 56 99 70Z" />
          </svg>
          <Mark />
        </div>
        <strong>Admin</strong>
        <div className="ht-inline">
          <span>{s.name}</span>
          <button className="ht-icon" onClick={() => action.run(logout)} aria-label="Sign out">
            <LogOut />
          </button>
        </div>
      </header>
      <div className="ht-workspace">
        <aside className="ht-sidebar">{links}</aside>
        <dialog className="ht-dialog ht-staffmenu" ref={menu}>
          <button className="ht-icon" aria-label="Close staff menu" onClick={() => menu.current?.close()}>
            <X />
          </button>
          {links}
        </dialog>
        <main className="ht-desk">
          <div className="ht-heading">
            <div>
              <Label>{dateText(Date.now())} IST</Label>
              <h1 className="ht-display">{areas[area][0]}</h1>
            </div>
            {area !== "daily" && (
              <Link className="ht-link" href="/admin">
                Daily operations <ArrowRight />
              </Link>
            )}
          </div>
          <Notice error>{action.error}</Notice>
          {!ok ? (
            <Notice error>You do not have permission for this page.</Notice>
          ) : area === "daily" ? (
            <Daily s={s} />
          ) : area === "reports" ? (
            <Reports />
          ) : area === "settings" ? (
            <SettingsView />
          ) : area === "catalogue" || area === "content" ? (
            <Publishing area={area} s={s} />
          ) : area === "inventory" && !order ? (
            <Inventory />
          ) : area === "customers" ? (
            <Customers />
          ) : ["recruitment", "service", "quotes", "enquiries"].includes(area) && !order ? (
            <Cases s={s} area={area} caseId={caseId} />
          ) : (
            <Sales s={s} area={area} orderId={order} />
          )}
        </main>
      </div>
    </>
  );
}
