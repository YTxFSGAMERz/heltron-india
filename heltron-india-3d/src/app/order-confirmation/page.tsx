"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Printer, PhoneCall, ArrowRight } from "lucide-react";

interface OrderData {
  orderId: string;
  createdAt: string;
  customer: { fullName: string; phone: string; email: string };
  shippingAddress: { line1: string; line2: string; landmark: string; pincode: string; city: string; state: string };
  installation: { slot: string; date: string };
  payment: { method: string; status: string; amount: number; currency: string };
  orderSummary: {
    items: { id: string; name: string; sku: string; quantity: number; unitPrice: number }[];
    couponDiscount: number; scrapRebate: number; totalPayable: number;
  };
}

function OrderConfirmationContent() {
  const orderId = useSearchParams().get("orderId");
  const [order, setOrder] = useState<OrderData | null>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let receipt: OrderData | null = null;
    try {
      if (orderId && /^HLT-[0-9a-f-]{36}$/i.test(orderId)) {
        const saved = sessionStorage.getItem("heltron_order_" + orderId);
        const candidate = saved ? JSON.parse(saved) : null;
        if (candidate?.orderId === orderId && Array.isArray(candidate.orderSummary?.items)) receipt = candidate;
      }
    } catch { /* No receipt available in this tab. */ }
    setOrder(receipt);
    setLoaded(true);
  }, [orderId]);
  if (!loaded) return <div className="p-20 text-center">Loading order receipt...</div>;
  if (!order) return (
    <main className="max-w-xl mx-auto p-8 space-y-5">
      <h1 className="text-2xl font-bold">Order receipt unavailable</h1>
      <p>This browser tab does not have a matching receipt. Contact Heltron with your order reference to confirm its status.</p>
      {orderId && <p className="break-all text-sm">Reference: {orderId}</p>}
      <Link href="/products" className="text-heltron-red font-bold">Continue shopping</Link>
    </main>
  );
  return (
    <main className="bg-solarex-light min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 space-y-6">
        <section className="bg-white rounded-3xl p-8 text-center space-y-4">
          <CheckCircle2 className="w-14 h-14 text-green-600 mx-auto" />
          <h1 className="text-3xl font-black">Order received</h1>
          <p className="text-gray-600">Your order has been recorded. Delivery and installation are subject to confirmation by Heltron.</p>
          <p className="font-mono break-all text-sm">{order.orderId}</p>
          <p className="text-sm font-semibold">Payment: Cash on delivery (unpaid)</p>
        </section>
        <section className="bg-white rounded-3xl p-6 sm:p-8 space-y-4">
          <div className="flex justify-between gap-4">
            <h2 className="text-lg font-bold">Order summary (not a tax invoice)</h2>
            <button onClick={() => window.print()} className="flex items-center gap-2 text-sm"><Printer className="w-4 h-4" /> Print</button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div><p className="font-bold">{order.customer.fullName}</p><p>{order.customer.phone}</p><p>{order.customer.email}</p></div>
            <div><p>{order.shippingAddress.line1}</p><p>{order.shippingAddress.line2}</p><p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}</p><p>Requested installation: {order.installation.slot}</p></div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50"><tr><th className="p-3">Product</th><th className="p-3">Qty</th><th className="p-3 text-right">Total</th></tr></thead>
              <tbody>{order.orderSummary.items.map(item => <tr key={item.id} className="border-b border-gray-100"><td className="p-3">{item.name}<br/><span className="text-xs text-gray-500">{item.sku}</span></td><td className="p-3">{item.quantity}</td><td className="p-3 text-right">₹{(item.unitPrice * item.quantity).toLocaleString("en-IN")}</td></tr>)}</tbody>
            </table>
          </div>
          <div className="text-right space-y-2">
            <p className="text-sm">Coupon discount: ₹{order.orderSummary.couponDiscount.toLocaleString("en-IN")}</p>
            <p className="text-sm">Provisional exchange credit: ₹{order.orderSummary.scrapRebate.toLocaleString("en-IN")}</p>
            {order.orderSummary.scrapRebate > 0 && <p className="text-xs text-gray-600">Exchange credit requires physical verification.</p>}
            <p className="text-xl font-black text-heltron-red">Amount due: ₹{order.payment.amount.toLocaleString("en-IN")}</p>
          </div>
        </section>
        <div className="flex flex-wrap gap-4">
          <a href="tel:+917975319194" className="bg-heltron-red text-white rounded-xl px-5 py-3 flex items-center gap-2"><PhoneCall className="w-4 h-4" /> Contact support</a>
          <Link href="/" className="rounded-xl px-5 py-3 bg-white flex items-center gap-2">Home <ArrowRight className="w-4 h-4" /></Link>
        </div>
      </div>
    </main>
  );
}

export default function OrderConfirmationPage() {
  return <Suspense fallback={<div className="p-20 text-center">Loading order receipt...</div>}><OrderConfirmationContent /></Suspense>;
}
