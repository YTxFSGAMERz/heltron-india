"use client";
import dynamic from "next/dynamic";
import { CartProvider } from "@/context/CartContext";
import { usePathname } from "next/navigation";

const CommerceFrame = dynamic(() => import("@/commerce/ui/Frame"));
export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const home = path === "/" || path === "/experience";
  return <CartProvider>{home ? children : <CommerceFrame>{children}</CommerceFrame>}</CartProvider>;
}
