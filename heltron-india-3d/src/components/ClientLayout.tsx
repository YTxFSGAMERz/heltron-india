"use client";

import dynamic from "next/dynamic";
import { CartProvider } from "@/context/CartContext";
import { usePathname } from "next/navigation";

const LegacySiteLayout = dynamic(() => import("./LegacySiteLayout"));

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const home = usePathname() === "/";
  return (
    <CartProvider>
      {home ? children : <LegacySiteLayout>{children}</LegacySiteLayout>}
    </CartProvider>
  );
}
