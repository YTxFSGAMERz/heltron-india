// Local demo only. Ask the loopback Auth emulator for the designated test number.
if (process.env.VERCEL || (process.env.HELTRON_ENV && process.env.HELTRON_ENV !== "emulator")) {
  throw Error("This helper only works in the local demo.");
}
const res = await fetch("http://127.0.0.1:9099/emulator/v1/projects/demo-heltron-nexus/verificationCodes", {
  redirect: "error",
  signal: AbortSignal.timeout(3000),
});
if (!res.ok) throw Error("Start the Heltron demo first.");
const { verificationCodes } = await res.json();
const entry = verificationCodes?.findLast((item) => item.phoneNumber === "+919000003219");
if (!entry || !/^\d{6}$/.test(entry.code)) {
  console.log("Use 9000003219 on the local account page and press Send code first.");
} else {
  console.log("Local emulator code for 9000003219", entry.code);
}
