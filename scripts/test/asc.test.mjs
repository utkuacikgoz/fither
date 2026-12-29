import assert from "node:assert/strict";
import { createPublicKey, generateKeyPairSync, verify } from "node:crypto";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import { makeToken, newIds, reviewNotesFrom, versionInProgress } from "../asc.mjs";

test("signs an ES256 token App Store Connect accepts in shape", () => {
  const { privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const pem = privateKey.export({ type: "pkcs8", format: "pem" });
  const token = makeToken({ keyId: "KEY123", issuerId: "issuer-uuid", privateKey: pem, now: 1000 });
  const [header, payload, signature] = token.split(".");
  assert.deepEqual(JSON.parse(Buffer.from(header, "base64url")), { alg: "ES256", kid: "KEY123", typ: "JWT" });
  assert.deepEqual(JSON.parse(Buffer.from(payload, "base64url")), {
    iss: "issuer-uuid",
    iat: 1000,
    exp: 2100,
    aud: "appstoreconnect-v1",
  });
  const ok = verify(
    "sha256",
    Buffer.from(`${header}.${payload}`),
    { key: createPublicKey(pem), dsaEncoding: "ieee-p1363" },
    Buffer.from(signature, "base64url"),
  );
  assert.ok(ok);
});

test("reads the App Review notes from the listing, within Apple's limit", async () => {
  const notes = reviewNotesFrom(await readFile(new URL("../../docs/store/listing.md", import.meta.url), "utf8"));
  assert.ok(notes.startsWith("FITHER is an equipment-free strength training app."));
  assert.ok(notes.includes("FITHER Lifetime"));
  assert.ok(notes.length <= 4000);
  assert.ok(!notes.includes("```"));
});

test("refuses a listing without §8 notes", () => {
  assert.throws(() => reviewNotesFrom("## 7. Other\n\ntext\n"), /no '## 8\.' section/);
  assert.throws(() => reviewNotesFrom("## 8. App Review notes\n\nno block\n## 9. Next\n"), /no fenced notes block/);
});

test("the version in progress is the newest one Apple still lets us edit", () => {
  const v = (id, state) => ({ id, attributes: { appStoreState: state } });
  assert.equal(versionInProgress([v("a", "REJECTED"), v("b", "READY_FOR_SALE")]).id, "a");
  assert.equal(versionInProgress([v("b", "READY_FOR_SALE")]), null);
  assert.equal(versionInProgress([{ id: "c", attributes: { appVersionState: "PREPARE_FOR_SUBMISSION" } }]).id, "c");
});

test("only certificates created after the snapshot are new", () => {
  assert.deepEqual(newIds(["a", "b"], ["a", "b", "c"]), ["c"]);
  assert.deepEqual(newIds([], []), []);
});
