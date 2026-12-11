"use client";

import React, { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PincodeModal from "@/components/PincodeModal";
import CartDrawer from "@/components/CartDrawer";
import FloatingQuickActions from "@/components/FloatingQuickActions";
import MobileBottomNav from "@/components/MobileBottomNav";
import { PincodeInfo } from "@/data/pincodes";

export default function LegacySiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isPincodeOpen, setIsPincodeOpen] = useState(false);
  const [currentPincode, setCurrentPincode] = useState("562130"); // Default to Heltron HQ PIN

  const handleSelectPincode = (pin: string, _info: PincodeInfo) => {
    setCurrentPincode(pin);
  };

  return (
    <>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&amp;family=Rubik:wght@400;500;600;700;800;900&amp;display=swap"
      />
      <div className="min-h-screen flex flex-col justify-between">
        <Header
          onOpenPincodeModal={() => setIsPincodeOpen(true)}
          currentPincode={currentPincode}
        />
        <main className="w-full pb-20 md:pb-0">{children}</main>
        <Footer />
        <PincodeModal
          isOpen={isPincodeOpen}
          onClose={() => setIsPincodeOpen(false)}
          onSelectPincode={handleSelectPincode}
          currentPincode={currentPincode}
        />
        <CartDrawer />
        <FloatingQuickActions />
        <MobileBottomNav />
      </div>
    </>
  );
}
