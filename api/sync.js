import { createHash } from "node:crypto";
import { BlobPreconditionFailedError, get, put } from "@vercel/blob";

const maxBytes = 4_000_000;

export default {
  async fetch(request) {
    const headers = { "Cache-Control": "no-store" };
    const reply = (status, error) => Response.json({ error }, { status, headers });
    if (request.method !== "GET" && request.method !== "PUT") {
      return new Response(null, { status: 405, headers: { ...headers, Allow: "GET, PUT" } });
    }

    const token = /^Bearer ([a-f0-9]{64})$/.exec(request.headers.get("Authorization") ?? "")?.[1];
    if (!token) return reply(401, "A sync passphrase is required.");
    if (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN) {
      return reply(503, "Cloud sync storage is not connected to this deployment.");
    }

    const name = createHash("sha256").update(token).digest("hex");
    const path = `study-quest-sync/v1/${name}`;
    try {
      if (request.method === "GET") {
        const result = await get(path, { access: "private", useCache: false });
        if (!result) return reply(404, "There is no cloud copy for this passphrase.");
        return new Response(result.stream, {
          headers: { ...headers, "Content-Type": "application/octet-stream", "X-Sync-Revision": result.blob.etag }
        });
      }

      // Keep HTTP cache preconditions separate from the Blob write precondition.
      const revision = request.headers.get("X-Sync-Revision");
      const creating = revision === "new";
      if (!revision) return reply(428, "A sync revision is required.");
      if (request.headers.get("Content-Type") !== "application/octet-stream") {
        return reply(415, "Expected an encrypted snapshot.");
      }
      if (Number(request.headers.get("Content-Length")) > maxBytes) return reply(413, "Snapshot exceeds 4 MB.");
      const data = await request.arrayBuffer();
      if (data.byteLength > maxBytes) return reply(413, "Snapshot exceeds 4 MB.");
      if (data.byteLength < 29 || new Uint8Array(data)[0] !== 1) {
        return reply(400, "Invalid encrypted snapshot.");
      }

      const result = await put(path, Buffer.from(data), {
        access: "private",
        addRandomSuffix: false,
        contentType: "application/octet-stream",
        ...(creating ? { allowOverwrite: false } : { allowOverwrite: true, ifMatch: revision })
      });
      return new Response(null, { status: 204, headers: { ...headers, "X-Sync-Revision": result.etag } });
    } catch (error) {
      // Blob rejects a create on an occupied pathname separately from an ETag mismatch.
      if (error instanceof BlobPreconditionFailedError ||
          (request.headers.get("X-Sync-Revision") === "new" && /already exists|allowOverwrite/i.test(error.message))) {
        return reply(409, "The cloud copy changed. Download it before uploading again.");
      }
      return reply(502, "Cloud sync storage is temporarily unavailable.");
    }
  }
};
