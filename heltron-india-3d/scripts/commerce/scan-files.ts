/** Run under a dedicated, trusted scanner identity with local ClamAV signatures. */
import { getStorage } from "firebase-admin/storage";
import type { DocumentReference } from "firebase-admin/firestore";
import { execFile } from "node:child_process";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { app, db } from "../../src/commerce/server/firebase";
import type { Uploaded } from "../../src/commerce/cases";
import {
  maxQueuedFiles,
  releaseUploadCapacity,
  scannerHealthWindow,
  uploadWindow,
} from "../../src/commerce/server/files";

const bucket = () => getStorage(app()).bucket();
async function clam(path: string, version = false) {
  return await new Promise<number>((resolve, reject) =>
    execFile("clamscan", version ? ["--version"] : ["--no-summary", path], { timeout: 45000 }, (err) =>
      !err
        ? resolve(0)
        : !version && err.code === 1
          ? resolve(1)
          : reject(new Error("Scanner unavailable. Quarantine retained.")),
    ),
  );
}
async function remove(ref: DocumentReference, expected: Uploaded) {
  const claimed = await db().runTransaction(async (tx) => {
    const snap = await tx.get(ref),
      current = snap.data() as Uploaded | undefined;
    if (!current) return null;
    if (current.state === "deleting") return current;
    if (
      current.id !== expected.id ||
      current.attached !== expected.attached ||
      current.generation !== expected.generation
    )
      return null;
    await releaseUploadCapacity(tx, current);
    tx.update(ref, { state: "deleting", deleteAt: Date.now(), capacityHeld: false });
    return current;
  });
  if (!claimed) return;
  await bucket()
    .file(claimed.path, claimed.generation ? { generation: claimed.generation } : undefined)
    .delete({ ignoreNotFound: true });
  await ref.delete();
}
async function cleanup() {
  const deleting = await db().collection("files").where("state", "==", "deleting").limit(100).get();
  for (const snap of deleting.docs) await remove(snap.ref, snap.data() as Uploaded);
  const expired = await db()
    .collection("files")
    .where("attached", "==", "")
    .where("createdAt", "<=", Date.now() - uploadWindow)
    .limit(100)
    .get();
  for (const snap of expired.docs) await remove(snap.ref, snap.data() as Uploaded);
}
async function finish(ref: DocumentReference, expected: Uploaded, result: number) {
  const removeObject = await db().runTransaction(async (tx) => {
    const snap = await tx.get(ref),
      current = snap.data() as Uploaded | undefined;
    if (
      !current ||
      current.state !== "quarantined" ||
      current.generation !== expected.generation
    )
      return false;
    await releaseUploadCapacity(tx, current);
    if (result === 0 && current.attached) {
      tx.update(ref, { state: "clean", scannedAt: Date.now(), capacityHeld: false });
      return false;
    }
    tx.update(ref, {
      state: "deleting",
      scannedAt: Date.now(),
      deleteAt: Date.now(),
      capacityHeld: false,
    });
    return true;
  });
  if (removeObject) await remove(ref, { ...expected, state: "deleting", capacityHeld: false });
}

async function scan() {
  await cleanup();
  await clam("", true);
  const pending = await db()
    .collection("files")
    .where("state", "==", "quarantined")
    .limit(maxQueuedFiles)
    .get();
  for (const doc of pending.docs) {
    const f = doc.data() as Uploaded;
    if (!f.generation || !f.attached) continue;
    const dir = await mkdtemp(join(tmpdir(), "heltron-scan-"));
    try {
      const [data] = await bucket().file(f.path, { generation: f.generation }).download();
      const dest = join(dir, "sample");
      await writeFile(dest, data, { mode: 0o600, flag: "wx" });
      await finish(doc.ref, f, await clam(dest));
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  }
  await db()
    .collection("uploadCapacity")
    .doc("global")
    .set({ scannerAt: Date.now(), scannerHealthyFor: scannerHealthWindow }, { merge: true });
}
scan().catch(() => {
  console.error("Could not verify files. Unverified files stay in quarantine.");
  process.exitCode = 1;
});
