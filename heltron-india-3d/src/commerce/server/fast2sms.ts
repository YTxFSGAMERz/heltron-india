import { unavailable } from "./firebase";

// Fast2SMS DLT Manager maps this numeric message ID to an approved, single-variable template.
function settings() {
  const e = process.env;
  const key = e.FAST2SMS_API_KEY?.trim();
  const sender = e.FAST2SMS_SENDER_ID?.trim();
  const message = e.FAST2SMS_MESSAGE_ID?.trim();
  if (
    !key ||
    !/^[!-~]+$/.test(key) ||
    !sender ||
    !/^[A-Za-z]{3,6}$/.test(sender) ||
    !message ||
    !/^[1-9]\d*$/.test(message) ||
    !Number.isSafeInteger(Number(message))
  )
    return;
  const production =
    e.HELTRON_ENV === "production" &&
    process.env.NODE_ENV === "production" &&
    (!e.VERCEL || e.VERCEL_ENV === "production");
  const testNumber = e.FAST2SMS_TEST_NUMBER;
  const development =
    !e.VERCEL &&
    !e.VERCEL_ENV &&
    e.HELTRON_ENV === "emulator" &&
    process.env.NODE_ENV === "development" &&
    e.HELTRON_DEV_PHONE === "sms" &&
    e.FIREBASE_ADMIN_PROJECT_ID === "demo-heltron-nexus" &&
    e.FIRESTORE_EMULATOR_HOST === "127.0.0.1:8085" &&
    /^[6-9]\d{9}$/.test(testNumber || "");
  if (!production && !development) return;
  return { key, sender, message: Number(message), limitTo: development ? testNumber : undefined };
}
export const smsEnabled = () => Boolean(settings());

export async function sendSms(mobile: string, code: string) {
  const config = settings();
  if (
    !config ||
    !/^[6-9]\d{9}$/.test(mobile) ||
    !/^\d{6}$/.test(code) ||
    (config.limitTo && config.limitTo !== mobile)
  )
    unavailable();
  try {
    const response = await fetch("https://www.fast2sms.com/dev/bulkV2", {
      method: "POST",
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: config.key,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        route: "dlt",
        sender_id: config.sender,
        message: config.message,
        variables_values: code,
        numbers: mobile,
      }),
    });
    if (!response.ok) unavailable();
    const result = await response.json();
    if (result?.return !== true || typeof result.request_id !== "string" || !result.request_id.trim())
      unavailable();
  } catch {
    // Never forward provider details, which may contain the recipient or message.
    unavailable();
  }
}
