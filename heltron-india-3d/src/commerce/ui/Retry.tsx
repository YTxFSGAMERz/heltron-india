"use client";
import { Call, Label } from "./Parts";
export default function Retry({ reset }: { reset: () => void }) {
  return (
    <section className="ht-wrap ht-section ht-stack" role="alert">
      <Label>Heltron India</Label>
      <h1 className="ht-display">We couldn’t load this page</h1>
      <p>Try again in a moment. If you already have an order reference, keep it handy when you call.</p>
      <div className="ht-actions">
        <button className="ht-btn" onClick={reset}>
          Try again
        </button>
        <Call />
      </div>
    </section>
  );
}
