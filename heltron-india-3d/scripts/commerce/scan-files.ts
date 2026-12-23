/** Run under a dedicated, trusted scanner identity with local ClamAV signatures. */
import { getStorage } from "firebase-admin/storage";
import { execFile } from "node:child_process";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { app, db } from "../../src/commerce/server/firebase";
import type { Uploaded } from "../../src/commerce/cases";
async function scan() {
  const pending = await db().collection("files").where("state", "==", "quarantined").limit(20).get();
  for (const doc of pending.docs) {
    const f = doc.data() as Uploaded;
    if (!f.generation) continue;
    const dir = await mkdtemp(join(tmpdir(), "heltron-scan-"));
    try {
      const [data] = await getStorage(app()).bucket().file(f.path, { generation: f.generation }).download();
      const dest = join(dir, "sample");
      await writeFile(dest, data, { mode: 0o600, flag: "wx" });
      const result = await new Promise<number>((resolve, reject) =>
        execFile("clamscan", ["--no-summary", dest], { timeout: 45000 }, (err) =>
          !err
            ? resolve(0)
            : err.code === 1
              ? resolve(1)
              : reject(new Error("Scanner unavailable. Quarantine retained.")),
        ),
      );
      await doc.ref.update(
        { state: result === 0 ? "clean" : "rejected", scannedAt: Date.now() },
        { lastUpdateTime: doc.updateTime },
      );
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  }
}
scan().catch(() => {
  console.error("Could not verify files. Unverified files stay in quarantine.");
  process.exitCode = 1;
});
