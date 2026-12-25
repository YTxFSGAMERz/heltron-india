import { getStorage } from "firebase-admin/storage";
import type { DocumentSnapshot, Transaction } from "firebase-admin/firestore";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { key } from "../contracts";
import type { Uploaded, CaseRow } from "../cases";
import { app, digest, local, privateHeaders } from "./firebase";
import { doc, type Change, operationId, operationKeyPattern } from "./records";
import { ensure } from "../model";
import { requireRole, notFound, type Actor } from "./session";

export const maxUpload = 3 * 1024 * 1024;
export const uploadWindow = 15 * 60000;
export const maxReservationFiles = 5;
export const maxReservationBytes = maxReservationFiles * maxUpload;
export const maxBrowserFiles = 5;
export const maxBrowserBytes = maxBrowserFiles * maxUpload;
export const maxQueuedFiles = 40;
export const maxQueuedBytes = maxQueuedFiles * maxUpload;
export const scannerHealthWindow = 5 * 60000;
const types = ["application/pdf", "image/jpeg", "image/png"] as const;
const capacity = () => doc("uploadCapacity", "global");
const browserCapacity = (owner: string) => doc("uploadBrowsers", digest(owner));
const reservationCapacity = (reservation: string) => doc("uploadReservations", reservation);
const reservationKey = z.string().regex(operationKeyPattern);
const count = (snapshot: DocumentSnapshot, field: string) => Number(snapshot.get(field) || 0);

export async function releaseUploadCapacity(tx: Transaction, f: Uploaded) {
  if (!f.capacityHeld) return;
  const globalRef = capacity(),
    browserRef = browserCapacity(f.owner),
    [global, browser] = await tx.getAll(globalRef, browserRef),
    globalFiles = count(global, "files"),
    globalBytes = count(global, "bytes"),
    browserFiles = count(browser, "files"),
    browserBytes = count(browser, "bytes");
  ensure(
    globalFiles > 0 && globalBytes >= f.size && browserFiles > 0 && browserBytes >= f.size,
    "Upload capacity needs operator review.",
    503,
    "upload_capacity",
  );
  tx.set(globalRef, { files: globalFiles - 1, bytes: globalBytes - f.size }, { merge: true });
  if (browserFiles === 1) tx.delete(browserRef);
  else
    tx.set(
      browserRef,
      { files: browserFiles - 1, bytes: browserBytes - f.size },
      { merge: true },
    );
}

export async function begin(c: Change, input: unknown) {
  const b = z
    .strictObject({
      type: z.enum(types),
      purpose: z.enum(["application", "warranty", "service"]),
      size: z.int().positive().max(maxUpload),
      reservation: reservationKey,
    })
    .parse(input);
  ensure(c.actor.browser, "Allow essential cookies to upload.", 401);
  if (b.purpose === "application") ensure(b.type === "application/pdf", "Upload a PDF résumé.", 422);
  const action = b.purpose === "application" ? "applications" : "enquiries",
    reservation = operationId(c.actor, action, b.reservation),
    globalRef = capacity(),
    browserRef = browserCapacity(c.actor.browser),
    reservationRef = reservationCapacity(reservation),
    [global, browser, reserved] = await c.tx.getAll(globalRef, browserRef, reservationRef),
    globalFiles = count(global, "files"),
    globalBytes = count(global, "bytes"),
    browserFiles = count(browser, "files"),
    browserBytes = count(browser, "bytes"),
    reservationFiles = count(reserved, "files"),
    reservationBytes = count(reserved, "bytes");
  ensure(
    local() || count(global, "scannerAt") > c.now - scannerHealthWindow,
    "File scanning is temporarily unavailable. Please retry later.",
    503,
    "scanner_unhealthy",
  );
  ensure(
    globalFiles < maxQueuedFiles && globalBytes + b.size <= maxQueuedBytes,
    "File intake is busy. Please retry later.",
    503,
    "upload_capacity",
  );
  ensure(
    browserFiles < maxBrowserFiles && browserBytes + b.size <= maxBrowserBytes,
    "Finish or retry your existing uploads before adding more.",
    429,
    "upload_capacity",
  );
  ensure(
    reservationFiles < maxReservationFiles && reservationBytes + b.size <= maxReservationBytes,
    "Choose up to five files for this request.",
    422,
    "upload_capacity",
  );
  const id = randomUUID(),
    file: Uploaded = {
      id,
      type: b.type,
      purpose: b.purpose,
      size: b.size,
      owner: c.actor.browser,
      path: "private/" + b.purpose + "/" + id,
      state: "pending",
      attached: "",
      createdAt: c.now,
      reservation,
      capacityHeld: true,
    };
  c.tx.set(globalRef, { files: globalFiles + 1, bytes: globalBytes + b.size }, { merge: true });
  c.tx.set(
    browserRef,
    { files: browserFiles + 1, bytes: browserBytes + b.size },
    { merge: true },
  );
  c.tx.set(
    reservationRef,
    {
      files: reservationFiles + 1,
      bytes: reservationBytes + b.size,
      expiresAt: new Date(c.now + uploadWindow),
    },
    { merge: true },
  );
  c.tx.create(doc("files", id), file);
  return { id };
}
export async function upload(a: Actor, id: string, bytes: Buffer) {
  const ref = doc("files", key.parse(id)),
    f = (await ref.get()).data() as Uploaded | undefined;
  if (!f || f.owner !== a.browser || !a.browser || f.createdAt < Date.now() - uploadWindow) notFound();
  if (f.state === "quarantined" || f.state === "clean") return { id, state: f.state };
  ensure(
    f.state === "pending" && !f.attached && bytes.length === f.size,
    "Check the file size or select it again.",
    422,
  );
  const valid =
    f.type === "application/pdf"
      ? bytes.subarray(0, 5).toString() === "%PDF-" && bytes.subarray(-1024).includes(Buffer.from("%%EOF"))
      : f.type === "image/jpeg"
        ? bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
        : bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"));
  ensure(valid, "The file contents do not match the selected format.", 422);
  const dest = getStorage(app()).bucket().file(f.path);
  await dest.save(bytes, {
    resumable: false,
    metadata: { contentType: f.type, cacheControl: "private, no-store", contentDisposition: "attachment" },
    preconditionOpts: { ifGenerationMatch: 0 },
  });
  const [meta] = await dest.getMetadata();
  await ref.update({ generation: String(meta.generation), state: "quarantined", uploaded: Date.now() });
  return { id, state: "quarantined" };
}
export async function download(a: Actor, id: string) {
  const f = (await doc("files", key.parse(id)).get()).data() as Uploaded | undefined;
  if (!f?.attached) notFound();
  const row = (await doc("cases", f.attached).get()).data() as CaseRow | undefined;
  if (!row) notFound();
  requireRole(a, row.role);
  ensure(f.state === "clean" && f.generation, "Evidence is still quarantined or failed scanning.", 423);
  const [bytes] = await getStorage(app()).bucket().file(f.path, { generation: f.generation }).download();
  await doc("auditLog", randomUUID()).create({
    time: Date.now(),
    type: "file-read",
    id,
    ref: row.ref,
    by: a.uid,
    detail: f.purpose,
  });
  const ext = f.type === "application/pdf" ? "pdf" : f.type === "image/png" ? "png" : "jpg";
  return new Response(new Uint8Array(bytes), {
    headers: {
      ...privateHeaders,
      "Content-Security-Policy": "sandbox",
      "Content-Disposition": 'attachment; filename="heltron-' + id + "." + ext + '"',
      "Content-Type": "application/octet-stream",
    },
  });
}
