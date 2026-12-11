export const anatomy = [
  {
    id: "sleeves",
    name: "Tubular sleeves",
    description:
      "Woven sleeves hold the positive active material around each conducting spine.",
  },
  {
    id: "active",
    name: "Positive active material",
    description:
      "The sleeve holds porous positive material against the conducting spine. In the charged cell this material is lead dioxide.",
  },
  {
    id: "spines",
    name: "Lead spines",
    description:
      "Each spine gives current a path from the active material up to the collector.",
  },
  {
    id: "separator",
    name: "Separator",
    description:
      "This porous sheet keeps the opposite plates apart while ions pass through.",
  },
  {
    id: "negative",
    name: "Negative plate",
    description:
      "A lead grid supports the negative active material in the cell.",
  },
  {
    id: "collector",
    name: "Collector bar",
    description:
      "The bar joins the plate group so current can flow to the next connection.",
  },
  {
    id: "fluid",
    name: "Electrolyte",
    description:
      "The liquid between the plates carries ions during charge and discharge.",
  },
  {
    id: "lid",
    name: "Lid and floats",
    description:
      "Six caps sit above the cell bays. The floats indicate the liquid level.",
  },
  {
    id: "case",
    name: "Ribbed case",
    description:
      "The moulded shell supports the cell bays and contains the electrolyte.",
  },
] as const;
export type PartId = (typeof anatomy)[number]["id"];
