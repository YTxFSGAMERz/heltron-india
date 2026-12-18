"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { prepareOrder } from "@/lib/orderRequest";
type Receipt = ReturnType<typeof prepareOrder> & { orderId: string; createdAt: string };
function ReceiptContent() {
  const id = useSearchParams().get("orderId");
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    setReceipt(null);
    try {
      const saved = JSON.parse(sessionStorage.getItem(`heltron_order_${id}`) ?? "null");
      if (saved?.orderId === id && saved?.status === "PENDING_REVIEW" && Array.isArray(saved?.orderSummary?.items)) setReceipt(saved);
    } catch {}
    setLoaded(true);
  }, [id]);
  return <main className="max-w-3xl mx-auto px-6 py-16 space-y-7">
    <h1 className="text-3xl font-bold">{receipt ? "Your request has been received" : loaded ? "Order receipt unavailable" : "Loading your receipt…"}</h1>
    {receipt ? <>
      <p>Heltron needs to confirm stock, installation, delivery and the final price. No online payment has been collected. This saved request is not a tax invoice or dispatch confirmation.</p>
      <p className="break-all text-sm">Reference: {receipt.orderId}</p>
      <p>{receipt.customer.fullName} · {receipt.customer.phone}</p>
      <p>{receipt.shippingAddress.line1}, {receipt.shippingAddress.city} {receipt.shippingAddress.pincode}</p>
      <table className="w-full text-left"><caption className="text-left font-bold mb-4">Requested products</caption>
        <thead><tr><th>Product</th><th>Quantity</th><th>Estimate</th></tr></thead>
        <tbody>{receipt.orderSummary.items.map(item => <tr key={item.id} className="border-t"><td className="py-3">{item.name}</td><td>{item.quantity}</td><td>₹{(item.unitPrice * item.quantity).toLocaleString("en-IN")}</td></tr>)}</tbody>
      </table>
      <p className="font-bold">Estimated total: ₹{receipt.payment.amount.toLocaleString("en-IN")}</p>
      <p className="text-sm">Coupon and exchange estimates are subject to confirmation. Any exchange rebate requires inspection of the old battery. Installation preference: {receipt.installation.slot}.</p>
      <button className="border px-5 py-3 rounded-lg" onClick={() => window.print()}>Print request</button>
    </> : loaded && <p>No saved receipt for this reference is available in this tab. Contact Heltron to check your request; an order number alone does not provide access to customer details.</p>}
    <p><a className="underline" href={`https://wa.me/917975319194?text=${encodeURIComponent("Hi Heltron, please help me check my order request" + (id ? " " + id : "") + ".")}`} target="_blank" rel="noreferrer">Ask Heltron on WhatsApp</a></p>
    <Link className="underline" href="/">Return to your home energy journey</Link>
  </main>;
}
export default function OrderConfirmation() { return <Suspense fallback={<p className="p-12">Loading your receipt…</p>}><ReceiptContent /></Suspense>; }
