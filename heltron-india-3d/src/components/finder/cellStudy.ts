export type Cycle = "discharge" | "charge";
export const samples = [
  {
    id: "sleeves",
    title: "Woven sleeve",
    detail:
      "The porous sleeve holds positive material around each spine and lets electrolyte reach it.",
  },
  {
    id: "active",
    title: "Positive material",
    detail:
      "Porous lead dioxide is the charged positive material. Its large internal surface contacts the electrolyte.",
  },
  {
    id: "spines",
    title: "Conducting spine",
    detail:
      "The lead-alloy spine connects the positive material to the collector above.",
  },
  {
    id: "separator",
    title: "Separator",
    detail:
      "The porous insulator keeps the electrodes apart while ions move through the liquid in its pores.",
  },
  {
    id: "negative",
    title: "Negative plate",
    detail:
      "A grid supports sponge lead, the active material of the charged negative plate.",
  },
] as const;
export type Sample = (typeof samples)[number]["id"];
export const cycles = {
  discharge: {
    label: "Discharge",
    title: "Supplying the home",
    description:
      "Electrons leave the negative plate through the external load and return to the positive plate. Sulfate from the electrolyte becomes part of lead sulfate at both plates.",
    circuit: "− → Load → +",
    ions: "Sulfate enters both plates",
  },
  charge: {
    label: "Charge",
    title: "Restoring the cell",
    description:
      "The charger drives electrons to the negative plate and draws them from the positive plate. Both plates release sulfate as lead and lead dioxide form again.",
    circuit: "+ → Charger → −",
    ions: "Sulfate returns to the liquid",
  },
};
