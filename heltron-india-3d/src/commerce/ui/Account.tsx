"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, LogOut, RefreshCw } from "lucide-react";
import { Login, logout } from "./Login";
import { useAction, useData } from "./http";
import { Call, Busy, Empty, Go, Notice, Label } from "./Parts";
import { OrderView } from "./Tracking";
import { states, money, dateText, type PublicOrder } from "../model";
import { caseTitles, type CaseRow } from "../cases";

const views = {
  orders: ["Orders", "/account"],
  warranties: ["Warranties", "/account/warranties"],
  service: ["Service history", "/account/service"],
};
type Warranty = {
  id: string;
  ref: string;
  serial: string;
  sku: string;
  warranty: string;
  status: string;
  purchase: string;
};
type Line =
  | PublicOrder
  | Warranty
  | Pick<CaseRow, "kind" | "id" | "ref" | "next" | "status" | "visit" | "updatedAt">;
export function Account({
  section = "orders",
  id,
  fromCheckout = false,
}: {
  section?: keyof typeof views;
  id?: string;
  fromCheckout?: boolean;
}) {
  const router = useRouter();
  const back = fromCheckout && (
    <Link href="/checkout" replace className="ht-link ht-back-checkout">
      Return to checkout <ArrowRight />
    </Link>
  );
  const auth = useData<{ id: string }>("/session"),
    action = useAction();
  const [after, show] = useState("");
  const history = useData<{ rows: Line[]; after: string }>(
    auth.data && !id ? "/me/" + section + (after ? "?after=" + after : "") : null,
  );
  if (!auth.busy && auth.error && auth.error.status !== 401) {
    return (
      <div className="ht-wrap ht-section ht-account-shell">
        {back}
        <section className="ht-auth">
          <div className="ht-auth-lead">
            <div>
              <Label>Your Heltron account</Label>
              <h1 className="ht-display">Orders &amp; service</h1>
              <p>Need help with a purchase? Have your order reference ready when you call.</p>
            </div>
            <Link href="/products" className="ht-link">
              Browse products <ArrowRight />
            </Link>
          </div>
          <div className="ht-auth-form ht-stack">
            <h2>We couldn’t open your account</h2>
            <p role="alert">
              {auth.error.status === 0
                ? "Check your connection and try again."
                : "Account access is temporarily unavailable. Try again in a moment or call our team."}
            </p>
            <button type="button" className="ht-btn" onClick={auth.reload}>
              Try again <RefreshCw />
            </button>
            <Call />
          </div>
        </section>
      </div>
    );
  }
  if (!auth.data)
    return auth.busy ? (
      <div className="ht-wrap ht-section ht-account-shell">
        <Busy />
      </div>
    ) : (
      <div className="ht-wrap ht-section ht-account-shell">
        {back}
        <Login onDone={fromCheckout ? () => router.replace("/checkout") : auth.reload} />
      </div>
    );
  return (
    <div className="ht-wrap ht-section ht-account-shell">
      {back}
      <div className="ht-heading">
        <div>
          <Label>My account</Label>
          {!id && <h1 className="ht-display">{views[section][0]}</h1>}
        </div>
        <button className="ht-link" onClick={() => action.run(logout)}>
          Sign out <LogOut />
        </button>
      </div>
      <Notice error>{action.error}</Notice>
      <nav className="ht-actions ht-tabs" aria-label="Account">
        {Object.entries(views).map(([key, [name, href]]) => (
          <Link href={href} key={key} aria-current={key === section ? "page" : undefined}>
            {name}
          </Link>
        ))}
      </nav>
      {id ? (
        <OrderView id={id} />
      ) : (
        <div className="ht-stack ht-account-rows">
          {history.error && (
            <Notice error>
              {history.error.message}{" "}
              <button className="ht-link" onClick={history.reload}>
                Retry
              </button>
            </Notice>
          )}
          {history.busy ? (
            <Busy />
          ) : history.data && history.data.rows.length ? (
            history.data.rows.map((row) => (
              <article key={row.id} className="ht-box ht-between">
                {"state" in row ? (
                  <>
                    <div>
                      <small>
                        {row.ref} · {dateText(row.updatedAt)} IST
                      </small>
                      <h3>{states[row.state]}</h3>
                      <p>
                        {row.estimate.lines.map((l) => l.sku).join(", ")} ·{" "}
                        {money(row.offer?.total ?? row.estimate.total)}
                      </p>
                    </div>
                    <Go href={"/account/orders/" + row.id} kind="outline">
                      Review order
                    </Go>
                  </>
                ) : "serial" in row ? (
                  <>
                    <div>
                      <small>
                        {row.ref} · Unit {row.serial}
                      </small>
                      <h3>
                        {row.sku} · {row.status}
                      </h3>
                      <p>{row.warranty}</p>
                    </div>
                    {row.status === "verified" && (
                      <Go href={"/support?type=claim&unit=" + row.id} kind="outline">
                        Make a claim
                      </Go>
                    )}
                  </>
                ) : (
                  <div>
                    <small>
                      {row.ref} · {dateText(row.updatedAt)} IST
                    </small>
                    <h3>
                      {caseTitles[row.kind]} · {row.status}
                    </h3>
                    <p>{row.next}</p>
                    {row.visit && <p>{row.visit}</p>}
                  </div>
                )}
              </article>
            ))
          ) : (
            history.data && (
              <Empty title="No linked records yet">
                <p>
                  Only verified records appear here. Ask Heltron to review an earlier purchase or service
                  reference.
                </p>
                <Go href="/support">Visit support</Go>
              </Empty>
            )
          )}
          <div className="ht-between">
            {after && (
              <button className="ht-link" onClick={() => show("")}>
                First page
              </button>
            )}
            {history.data?.after && (
              <button className="ht-link" onClick={() => show(history.data!.after)}>
                Older records <ArrowRight />
              </button>
            )}
          </div>
          <div className="ht-box ht-stack">
            <h3>Missing an order or warranty?</h3>
            <p>
              Share your account ID and reference with Heltron for an ownership review. A matching phone
              number alone cannot link an old record.
            </p>
            <code>{auth.data.id}</code>
            <Link className="ht-link" href="/contact-us?type=ownership">
              Request review <ArrowRight />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
