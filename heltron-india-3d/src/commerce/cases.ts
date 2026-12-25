import type { Intake } from "./contracts";
import type { Role } from "./model";
export const teams: Record<Intake["kind"], Role> = {
  contact: "enquiries",
  privacy: "enquiries",
  press: "enquiries",
  visit: "enquiries",
  recycling: "enquiries",
  partner: "partners",
  survey: "sales",
  fleet: "sales",
  quotation: "sales",
  callback: "sales",
  application: "recruitment",
  service: "service",
  warranty: "service",
  claim: "service",
  ownership: "service",
  return: "service",
  cancellation: "service",
};
export const caseTitles: Record<Intake["kind"], string> = {
  contact: "Customer enquiry",
  privacy: "Privacy enquiry",
  press: "Media enquiry",
  visit: "Factory visit",
  recycling: "Battery collection",
  partner: "Partner application",
  survey: "Site survey",
  fleet: "Fleet quotation",
  quotation: "Commercial quotation",
  callback: "Callback",
  application: "Job application",
  service: "Service ticket",
  warranty: "Warranty registration",
  claim: "Warranty claim",
  ownership: "Account review",
  return: "Return",
  cancellation: "Cancellation",
};
export const workflow: Record<string, string[]> = {
  received: ["acknowledged", "needs evidence", "declined"],
  acknowledged: ["scheduled", "in progress", "needs evidence", "resolved", "declined"],
  "needs evidence": ["acknowledged", "declined"],
  scheduled: ["in progress", "visit missed", "resolved", "declined"],
  "visit missed": ["scheduled", "declined"],
  "in progress": ["scheduled", "repaired", "replaced", "follow-up", "resolved", "declined"],
  repaired: ["follow-up", "resolved"],
  replaced: ["follow-up", "resolved"],
  "follow-up": ["resolved", "in progress"],
  resolved: ["reopened"],
  reopened: ["acknowledged", "in progress"],
  declined: ["reopened"],
  verified: ["reopened"],
  collected: ["resolved"],
};
export function steps(kind: Intake["kind"], state: string) {
  const steps = workflow[state] || [];
  if (kind === "warranty")
    return state === "verified" || state === "declined"
      ? ["reopened"]
      : state === "needs evidence"
        ? ["acknowledged", "declined"]
        : state === "acknowledged"
          ? ["verified", "needs evidence", "declined"]
          : ["acknowledged", "needs evidence", "declined"];
  if (kind === "recycling" && state === "scheduled") return ["collected", "visit missed", "declined"];
  if (!["service", "claim"].includes(kind))
    return steps.filter((s) => !["repaired", "replaced"].includes(s));
  return steps;
}
export type CaseRow = {
  id: string;
  ref: string;
  kind: Intake["kind"];
  role: Role;
  status: string;
  createdAt: number;
  updatedAt: number;
  responded: number;
  version: number;
  customerId: string;
  next: string;
  visit: string;
  quote: number;
  outcome: string;
  certificate: string;
};
export type Uploaded = {
  id: string;
  type: string;
  purpose: "warranty" | "application" | "service" | "media";
  owner: string;
  size: number;
  state: "pending" | "quarantined" | "clean" | "rejected" | "deleting";
  path: string;
  attached: string;
  createdAt: number;
  reservation?: string;
  capacityHeld?: boolean;
  generation?: string;
};
