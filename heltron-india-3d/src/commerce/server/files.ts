import { getStorage } from "firebase-admin/storage";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { key } from "../contracts";
import type { Uploaded, CaseRow } from "../cases";
import { app, privateHeaders } from "./firebase";
import { doc, type Change, audit } from "./records";
import { ensure } from "../model";
import { requireRole, notFound, type Actor } from "./session";

export const maxUpload = 3 * 1024 * 1024;
const types = ["application/pdf", "image/jpeg", "image/png"] as const;
export async function begin(c: Change, input: unknown) {
  const b = z
    .strictObject({
      type: z.enum(types),
      purpose: z.enum(["application", "warranty", "service"]),
      size: z.int().positive().max(maxUpload),
    })
    .parse(input);
  ensure(c.actor.browser, "Allow essential cookies to upload.", 401);
  if (b.purpose === "application") ensure(b.type === "application/pdf", "Upload a PDF résumé.", 422);
  const id = randomUUID(),
    file: Uploaded = {
      id,
      ...b,
      owner: c.actor.browser,
      path: "private/" + b.purpose + "/" + id,
      state: "pending",
      attached: "",
      createdAt: c.now,
    };
  c.tx.create(doc("files", id), file);
  audit(c, "file", id, b.purpose, "Reserved upload");
  return { id };
}
export async function upload(a: Actor, id: string, bytes: Buffer) {
  const ref = doc("files", key.parse(id)),
    f = (await ref.get()).data() as Uploaded | undefined;
  if (!f || f.owner !== a.browser || !a.browser || f.createdAt < Date.now() - 15 * 60000) notFound();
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
