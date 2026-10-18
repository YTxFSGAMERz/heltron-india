import fs from "fs";

const header = fs.readFileSync("src/components/Header.tsx", "utf-8");
const footer = fs.readFileSync("src/components/Footer.tsx", "utf-8");

const requiredLinks = [
  { text: "About Us", link: "/about-us" },
  { text: "Commercial Solutions", link: "/commercial-solutions" },
  { text: "Sustainability & EPR", link: "/sustainability-and-epr" },
  { text: "Warranty Policy", link: "/warranty-policy" },
  { text: "Privacy Policy", link: "/privacy-policy" },
  { text: "Terms & Conditions", link: "/terms-and-conditions" },
  { text: "Cancellation and Returns", link: "/cancellation-and-returns" },
  { text: "Careers", link: "/careers" },
  { text: "Media Room", link: "/media-room" },
  { text: "Knowledge Hub / Blogs", link: "/blogs" },
  { text: "Contact Us", link: "/contact-us" }
];

for (const { text, link } of requiredLinks) {
  if (!footer.includes(link)) {
    console.error(`Footer missing required real link for ${text}: ${link}`);
    process.exit(1);
  }
  if (!header.includes(link)) {
    console.error(`Header missing required real link for ${text}: ${link}`);
    process.exit(1);
  }
}

// Verify that footer does NOT map 'Our Story', 'Nelamangala Plant', 'CSR', 'Careers' to store-locator
if (footer.includes('href="/store-locator">Our Story') || footer.includes('href="/store-locator">Careers')) {
  console.error("Footer still has placeholder dummy links pointing to store-locator!");
  process.exit(1);
}

console.log("Header & Footer links verification test PASSED!");
process.exit(0);
