// import assert from "node:assert/strict";
// import { test } from "node:test";

// process.env.GEMINI_API_KEY ||= "rag-test-key";

// const { chunkDocumentText } = await import("./rag.service.js");

// test("chunkDocumentText normalizes whitespace and preserves overlapping excerpts", () => {
//   const source = Array.from(
//     { length: 30 },
//     (_, index) => `token-${index}`,
//   ).join("  ");
//   const chunks = chunkDocumentText(source, 40, 10);

//   assert.ok(chunks.length > 1);
//   assert.ok(chunks.every((chunk) => chunk.length <= 40));
//   assert.ok(chunks[0].includes(chunks[1].split(" ")[0]));
// });

// test("chunkDocumentText returns no chunks for empty input", () => {
//   assert.deepEqual(chunkDocumentText(" \n\t  "), []);
// });

// test("chunkDocumentText rejects invalid overlap settings", () => {
//   assert.throws(() => chunkDocumentText("text", 20, 20), RangeError);
// });
//
// *******************
// **********************
// *************************
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { after, before, test } from "node:test";
import express from "express";
import jwt from "jsonwebtoken";

process.env.GEMINI_API_KEY ||= "rag-test-key";
process.env.JWT_SECRET ||= "rag-test-jwt-secret";

const { chunkDocumentText } = await import("./rag.service.js");
const { default: ragRouter } = await import("../routes/rag.routes.js");
const { ragStorageDirectory } = await import("../config/rag.upload.config.js");
const { safeExecute } = await import("../../../../db/config.js");

let server;
let baseUrl;
let createdDocumentId;
let testPdfPath;
let ownerToken;
let otherUserToken;

before(async () => {
  const app = express();
  app.use(express.json());
  app.use("/api/rag", ragRouter);

  app.use((err, req, res, next) => {
    res.status(err.statusCode || 500).json({
      success: false,
      message: err.message,
    });
  });

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      baseUrl = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });

  const users = await safeExecute(
    "SELECT user_id FROM users WHERE user_id > ? LIMIT 1",
    [0],
  );
  if (users.length === 0) {
    throw new Error("No users found in database.");
  }
  const realUserId = users[0].user_id;
  const fakeOtherUserId = realUserId + 9999;

  ownerToken = jwt.sign(
    { id: realUserId, userId: realUserId },
    process.env.JWT_SECRET,
  );
  otherUserToken = jwt.sign(
    { id: fakeOtherUserId, userId: fakeOtherUserId },
    process.env.JWT_SECRET,
  );

  const userDir = path.join(ragStorageDirectory, String(realUserId));
  await fs.mkdir(userDir, { recursive: true });
  testPdfPath = path.join(userDir, "test-doc.pdf");
  const sampleContent = "%PDF-1.4\n%Sample PDF stream content";
  await fs.writeFile(testPdfPath, sampleContent);

  const result = await safeExecute(
    `INSERT INTO documents (user_id, title, mime_type, storage_path, byte_size, status)
     VALUES (?, ?, 'application/pdf', ?, ?, 'ready')`,
    [
      realUserId,
      "sample.pdf",
      `${realUserId}/test-doc.pdf`,
      Buffer.byteLength(sampleContent),
    ],
  );
  createdDocumentId = result.insertId;
});

after(async () => {
  if (createdDocumentId) {
    await safeExecute("DELETE FROM documents WHERE document_id = ?", [
      createdDocumentId,
    ]);
  }
  if (testPdfPath) {
    await fs.rm(testPdfPath, { force: true });
  }
  if (server) {
    server.close();
  }
  setTimeout(() => process.exit(0), 200).unref();
});

test("chunkDocumentText normalizes whitespace and preserves overlapping excerpts", () => {
  const source = Array.from(
    { length: 30 },
    (_, index) => `token-${index}`,
  ).join("  ");
  const chunks = chunkDocumentText(source, 40, 10);

  assert.ok(chunks.length > 1);
  assert.ok(chunks.every((chunk) => chunk.length <= 40));
  assert.ok(chunks[0].includes(chunks[1].split(" ")[0]));
});

test("chunkDocumentText returns no chunks for empty input", () => {
  assert.deepEqual(chunkDocumentText(" \n\t  "), []);
});

test("chunkDocumentText rejects invalid overlap settings", () => {
  assert.throws(() => chunkDocumentText("text", 20, 20), RangeError);
});

test("GET /api/rag/documents/:documentId/file - rejects unauthenticated request (401)", async () => {
  const res = await fetch(
    `${baseUrl}/api/rag/documents/${createdDocumentId}/file`,
  );
  assert.equal(res.status, 401);
});

test("GET /api/rag/documents/:documentId/file - rejects invalid documentId (400)", async () => {
  const res = await fetch(`${baseUrl}/api/rag/documents/abc/file`, {
    headers: { Authorization: `Bearer ${ownerToken}` },
  });
  assert.equal(res.status, 400);
});

test("GET /api/rag/documents/:documentId/file - denies access to non-owner (404)", async () => {
  const res = await fetch(
    `${baseUrl}/api/rag/documents/${createdDocumentId}/file`,
    {
      headers: { Authorization: `Bearer ${otherUserToken}` },
    },
  );
  assert.equal(res.status, 404);
});

test("GET /api/rag/documents/:documentId/file - streams PDF inline for owner (200)", async () => {
  const res = await fetch(
    `${baseUrl}/api/rag/documents/${createdDocumentId}/file`,
    {
      headers: { Authorization: `Bearer ${ownerToken}` },
    },
  );

  if (res.status !== 200) {
    console.error("UNEXPECTED STATUS:", res.status, await res.text());
  }
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("content-type"), "application/pdf");
  assert.match(res.headers.get("content-disposition"), /^inline;/);

  const bodyText = await res.text();
  assert.equal(bodyText, "%PDF-1.4\n%Sample PDF stream content");
});
