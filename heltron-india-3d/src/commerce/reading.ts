import type { Entry } from "./server/catalogue";

type Guide = { title: string; topic: string; summary: string; image: string; body: string; link: string };
export const copy: Record<string, Guide> = {
  "pm-surya-ghar-subsidy-guide-2026": {
    title: "Planning rooftop solar with PM Surya Ghar",
    topic: "Solar energy",
    image: "solar-rooftop-residential",
    summary:
      "Start with your electricity use, then check the official scheme portal before comparing installation quotes.",
    body: `## Read the units on your bill

The total you pay can include fixed charges. For a more useful comparison, look for monthly consumption in kilowatt-hours. A home using 360 units over 30 days uses about 12 kWh per day. That figure is a daily average, so it says little about the size of a sudden evening load.

## Make a list for the site survey

Tell the survey team which part of the roof is available and when it is shaded. Ask whether the proposed installation includes mounting, wiring, metering, installation and after-sales service. If you want backup during an outage, ask for that requirement in writing.

## Separate the quote from the subsidy

Use the PM Surya Ghar national portal to check current eligibility, the application process and participating vendors. Keep your application reference and the written quotation. A survey request on this website does not submit a government application or establish eligibility.

## Compare the same scope

Ask each provider for the proposed capacity, equipment list, installation terms and expected generation assumptions. Compare the equipment price before any potential subsidy, then record any approved assistance separately.`,
    link: "/solar-solutions",
  },
  "tall-tubular-vs-short-tubular": {
    title: "Tall or short tubular batteries?",
    topic: "Buying guides",
    image: "nelamangala-automated-assembly",
    summary:
      "Start with the space, inverter and backup target you already have. The shape of the battery tells only part of the story.",
    body: `## Start at the inverter

Write down the model, required battery voltage and the number of batteries in the existing bank. A single 12 V battery and a four-battery 48 V bank are different purchases, even if each unit has the same Ah rating.

## Check the space

Two batteries can have similar capacity but different case dimensions. Compare the published length, width and overall height with the enclosure specification. Ask the installer to confirm clearance, access and orientation before accepting a replacement.

## Compare like for like

Check the Ah number alongside the discharge rating. If the test durations differ, the printed capacities alone will not tell you which will run your appliances longer. Compare the expected runtime at the same running load, then ask how the result changes as the battery ages.

## Read the warranty in two parts

Ask whether the entire term offers replacement or whether a later period is pro rata. Save the serial number and invoice for each battery. When you compare models, check the applicable terms as well as the total number of months.`,
    link: "/products?category=tubular_batteries",
  },
  "5-maintenance-tips-inverter-battery": {
    title: "Five habits for easier battery service",
    topic: "Maintenance",
    image: "engineer-quality-testing",
    summary:
      "A useful service history starts on installation day. Keep these five things together so the technician can identify a change quickly.",
    body: `## 1. Save the model and serial

Keep the invoice with a readable photo of the model label taken at installation. For a set, record every serial separately so there is no guesswork about which unit was serviced.

## 2. Record a normal evening

Make a note of what usually runs during an outage and for how long. A television, laptop and two fans add up differently from the lights alone. A simple baseline helps you describe a change later.

## 3. Use the schedule for your model

Ask the installer for the model’s care instructions and next service date. Save both with your invoice. Different types of battery can have different maintenance requirements.

## 4. Describe changes clearly

Record the date of a reduced backup period, the appliances in use and any indicator message. Give the exact message to the service team when opening a ticket. Leave equipment inspection and repair to qualified personnel.

## 5. Close the loop

After each visit, keep the service reference, work completed and recommended follow-up. When a unit is replaced, add the new serial to your records and ask how the remaining warranty applies.`,
    link: "/support",
  },
  "c10-vs-c20-batteries-explained": {
    title: "C10 and C20, explained in amps",
    topic: "Battery engineering",
    image: "factory-cleanroom",
    summary:
      "Two 150 Ah labels can describe different tests. Read the small C-rating beside the capacity before comparing batteries.",
    body: `## The number is the test duration

A C10 capacity is stated at a ten-hour discharge rate. C20 uses a twenty-hour rate. These describe rating conditions, including a specified end voltage. They do not promise ten or twenty hours of backup in your home.

## A 150 Ah example

Divide the stated capacity by the duration of the test. For 150 Ah at C10 the test current is 15 A. For 150 Ah at C20 it is 7.5 A. Each label describes 150 amp-hours at its own test rate.

## Why the real load matters

A lead-acid battery’s usable capacity changes with discharge current. An inverter also uses energy while supplying appliances. A larger load can therefore reduce runtime more than a simple division of energy by watts would suggest.

## What to compare

Check the bank voltage, compatible charger, rated duration and expected runtime at your actual load. If you are replacing a solar battery, confirm the controller and existing bank with the installer before placing an order.`,
    link: "/solar-solutions#replacement",
  },
  "inverter-battery-sizing-south-india": {
    title: "How much backup does your home need?",
    topic: "Buying guides",
    image: "home-inverter-livingroom",
    summary:
      "Build a realistic evening load for a home in southern India, then compare battery banks against that target.",
    body: `## Write down what runs together

Start with one room. A 75 W fan, two 9 W lamps, a 100 W television and a 15 W router add up to 208 W. These are example running loads. Use the ratings of your own equipment when you have them.

## Add a time target

Four hours at a constant 208 W means 832 Wh of energy at the appliances. The battery must supply more than this to allow for inverter losses and the usable portion of the bank. Starting demand also needs a separate check.

## Check the existing system first

If you already have an inverter, select replacement batteries in the load calculator. Choose the exact model when available. An unknown inverter needs a compatibility check before an installed price is meaningful.

## Test a second scenario

Compare the same evening with the television off or with a lower-wattage fan. Check which combination still meets the chosen duration. Share both scenarios with Heltron if your daytime and evening needs differ.`,
    link: "/load-calculator",
  },
};
export const resources: Record<string, [string, string]> = {
  "pm-surya-ghar-subsidy-guide-2026": ["PM Surya Ghar national portal", "https://www.pmsuryaghar.gov.in/"],
  "c10-vs-c20-batteries-explained": [
    "Victron Energy guide to battery capacity",
    "https://www.victronenergy.com/upload/documents/SmartShunt/9172-Manual_BMV_and_SmartShunt-pdf-en.pdf#page=35",
  ],
  "5-maintenance-tips-inverter-battery": [
    "Battery maintenance background",
    "https://www.trojanbattery.com/resources/battery-maintenance",
  ],
};
export const associated: Record<string, string> = {
  "pm-surya-ghar-subsidy-guide-2026": "HSP-3KW-OG",
  "5-maintenance-tips-inverter-battery": "HTB-200TT",
  "c10-vs-c20-batteries-explained": "HSB-150C10",
  "inverter-battery-sizing-south-india": "HI-1100SW",
  "tall-tubular-vs-short-tubular": "HTB-150TT",
};
export const initialGuides: Entry[] = Object.entries(copy).map(([id, v]) => ({
  ...v,
  id,
  image: "/images/corporate/" + v.image + ".jpg",
  effective: "2026-12-23",
  updatedAt: 0,
  type: "article",
  version: 0,
  published: true,
  author: "Heltron editorial team",
}));
export function guides(content: Entry[]) {
  const list = new Map(initialGuides.map((v) => [v.id, v]));
  for (const entry of content.filter((e) => e.type === "article")) {
    if (entry.published) list.set(entry.id, entry);
    else list.delete(entry.id);
  }
  return [...list.values()].sort((a, b) => b.effective.localeCompare(a.effective));
}
