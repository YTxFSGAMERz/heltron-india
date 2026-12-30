"use client";

import React, { useEffect, useState } from "react";
import Header from "@/components/home/Header";
import PincodeModal from "@/components/PincodeModal";
import { PincodeInfo } from "@/data/pincodes";

export default function LegacySiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isPincodeOpen, setIsPincodeOpen] = useState(false);
  const [currentPincode, setCurrentPincode] = useState("562130"); // Default to Heltron HQ PIN

  // Preserve previously shared links to individual scenes.
  useEffect(() => {
    const hash = window.location.hash;
    if (
      /^#(experience|builder|current|nps-exterior|inside-nps|legacy|battery-match|working-cell|inverter|pedestal|view-(Studio|X-ray|Thermal|Cutaway)|era-[0-3])$/.test(
        hash,
      )
    )
      window.location.replace("/experience" + window.location.search + hash);
  }, []);

  const handleSelectPincode = (pin: string, _info: PincodeInfo) => {
    setCurrentPincode(pin);
  };

  return (
    <>
      <div className="heltron-home">
        <Header
          onOpenPincodeModal={() => setIsPincodeOpen(true)}
          currentPincode={currentPincode}
        />
        {children}
        <PincodeModal
          isOpen={isPincodeOpen}
          onClose={() => setIsPincodeOpen(false)}
          onSelectPincode={handleSelectPincode}
          currentPincode={currentPincode}
        />
      </div>
    </>
  );
}
