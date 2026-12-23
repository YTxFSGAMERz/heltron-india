"use client";
import { Printer } from "lucide-react";
export function Print() {
  return (
    <button className="ht-btn small outline" onClick={() => window.print()}>
      <Printer />
      Print page
    </button>
  );
}
