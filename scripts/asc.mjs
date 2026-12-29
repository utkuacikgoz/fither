#!/usr/bin/env node
// App Store Connect from the command line, with the team's API key and no
// dependencies. Run by .github/workflows/app-store.yml (and the ship
// workflow's certificate cleanup); it also runs on the Mac:
//
//   ASC_KEY_ID=… ASC_ISSUER_ID=… ASC_KEY_P8="$(cat AuthKey_….p8)" \
//     node scripts/asc.mjs status
//
//   status                 the version in progress, its build, the latest
//                          builds, every product's state, open submissions
//   select-build <number>  put that build on the version in progress
//   notes                  App Review notes := docs/store/listing.md §8
//   submit                 submit the version in progress for review
//   latest-build <version> the highest build number Apple has for it, or 0
//   dev-certs             print the ids of the team's development certificates
//   revoke-dev-certs <ids> revoke the development certificates not in <ids>
//                          (a comma-separated list printed by dev-certs)
//
// Never prints a key, a token or anything read from the environment.

import { createPrivateKey, sign } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const APP_ID = "6808850285";
const API = "https://api.appstoreconnect.apple.com";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NOTES_LIMIT = 4000;

// Versions Apple still lets us change; the first is the one in progress.
const EDITABLE_VERSION_STATES = new Set([
  "PREPARE_FOR_SUBMISSION",
  "DEVELOPER_REJECTED",
  "REJECTED",
  "METADATA_REJECTED",
  "INVALID_BINARY",
  "WAITING_FOR_REVIEW",
]);
// Submissions that can still take items or be (re)submitted.
const OPEN_SUBMISSION_STATES = new Set(["READY_FOR_REVIEW", "UNRESOLVED_ISSUES"]);
const DEV_CERT_TYPES = "DEVELOPMENT,IOS_DEVELOPMENT";

const b64url = (input) => Buffer.from(input).toString("base64url");

/** An ES256 token for the App Store Connect API, valid for `ttl` seconds (max 1200). */
export function makeToken({ keyId, issuerId, privateKey, now = Math.floor(Date.now() / 1000), ttl = 1100 }) {
  const header = b64url(JSON.stringify({ alg: "ES256", kid: keyId, typ: "JWT" }));
  const payload = b64url(JSON.stringify({ iss: issuerId, iat: now, exp: now + ttl, aud: "appstoreconnect-v1" }));
  const key = createPrivateKey(privateKey);
  const signature = sign("sha256", Buffer.from(`${header}.${payload}`), { key, dsaEncoding: "ieee-p1363" });
  return `${header}.${payload}.${b64url(signature)}`;
}

/** The first fenced block under "## 8." in the listing: the App Review notes. */
export function reviewNotesFrom(listing) {
  const section = listing.split(/^## 8\.[^\n]*$/m)[1];
  if (!section) throw new Error("docs/store/listing.md has no '## 8.' section");
  const match = /^```[^\n]*\n([\s\S]*?)\n```$/m.exec(section.split(/^## 9\./m)[0]);
  if (!match) throw new Error("listing.md §8 has no fenced notes block");
  const notes = match[1].trim();
  if (notes.length > NOTES_LIMIT) throw new Error(`review notes are ${notes.length} characters; Apple allows ${NOTES_LIMIT}`);
  return notes;
}

/** The version in progress: the newest iOS version Apple still lets us edit. */
export function versionInProgress(versions) {
  return versions.find((v) => EDITABLE_VERSION_STATES.has(v.attributes.appStoreState ?? v.attributes.appVersionState)) ?? null;
}

/** Ids in `current` that are not in `before`. */
export function newIds(before, current) {
  const keep = new Set(before);
  return current.filter((id) => !keep.has(id));
}

function client() {
  const keyId = process.env.ASC_KEY_ID;
  const issuerId = process.env.ASC_ISSUER_ID;
  const privateKey = process.env.ASC_KEY_P8;
  if (!keyId || !issuerId || !privateKey) {
    throw new Error("ASC_KEY_ID, ASC_ISSUER_ID and ASC_KEY_P8 must be set (GitHub secrets of the same names)");
  }
  const token = makeToken({ keyId, issuerId, privateKey });
  return async function request(method, urlPath, body) {
    const response = await fetch(`${API}${urlPath}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (response.status === 204) return null;
    const text = await response.text();
    const json = text ? JSON.parse(text) : null;
    if (!response.ok) {
      const detail = (json?.errors ?? []).map((e) => `${e.code}: ${e.detail ?? e.title}`).join("; ");
      throw new Error(`${method} ${urlPath} -> ${response.status} ${detail}`);
    }
    return json;
  };
}

async function versions(request) {
  const res = await request("GET", `/v1/apps/${APP_ID}/appStoreVersions?filter[platform]=IOS&limit=10&include=build`);
  const builds = new Map((res.included ?? []).filter((i) => i.type === "builds").map((b) => [b.id, b]));
  return res.data.map((v) => ({ ...v, build: builds.get(v.relationships?.build?.data?.id) ?? null }));
}

async function latestBuilds(request, limit = 6) {
  const res = await request(
    "GET",
    `/v1/builds?filter[app]=${APP_ID}&sort=-uploadedDate&limit=${limit}&include=preReleaseVersion`,
  );
  const pre = new Map((res.included ?? []).map((p) => [p.id, p.attributes.version]));
  return res.data.map((b) => ({
    id: b.id,
    number: b.attributes.version,
    version: pre.get(b.relationships?.preReleaseVersion?.data?.id) ?? "?",
    processing: b.attributes.processingState,
    expired: b.attributes.expired,
    uploaded: b.attributes.uploadedDate,
  }));
}

async function openSubmissions(request) {
  const res = await request("GET", `/v1/reviewSubmissions?filter[app]=${APP_ID}&filter[platform]=IOS&limit=10`);
  return res.data;
}

async function inProgress(request) {
  const version = versionInProgress(await versions(request));
  if (!version) throw new Error("no editable iOS version: create the next version in App Store Connect first");
  return version;
}

const out = [];
function say(line = "") {
  out.push(line);
  console.log(line);
}

async function status(request) {
  const all = await versions(request);
  say("## Versions");
  for (const v of all.slice(0, 3)) {
    const b = v.build ? `build ${v.build.attributes.version}` : "no build selected";
    say(`- ${v.attributes.versionString}: ${v.attributes.appStoreState ?? v.attributes.appVersionState} (${b})`);
  }
  say("");
  say("## Latest builds");
  for (const b of await latestBuilds(request)) {
    say(`- ${b.version} (${b.number}): ${b.processing}${b.expired ? ", expired" : ""}, uploaded ${b.uploaded}`);
  }
  say("");
  say("## Subscriptions");
  const groups = await request("GET", `/v1/apps/${APP_ID}/subscriptionGroups?include=subscriptions&limit=10`);
  for (const s of (groups.included ?? []).filter((i) => i.type === "subscriptions")) {
    say(`- ${s.attributes.name} (${s.attributes.productId}): ${s.attributes.state}`);
  }
  say("");
  say("## In-app purchases");
  const iaps = await request("GET", `/v1/apps/${APP_ID}/inAppPurchasesV2?limit=20`);
  for (const p of iaps.data) {
    say(`- ${p.attributes.name} (${p.attributes.productId}, ${p.attributes.inAppPurchaseType}): ${p.attributes.state}`);
  }
  say("");
  say("## Review submissions");
  for (const s of (await openSubmissions(request)).slice(0, 5)) {
    say(`- ${s.id}: ${s.attributes.state}${s.attributes.submittedDate ? `, submitted ${s.attributes.submittedDate}` : ""}`);
  }
}

async function selectBuild(request, number) {
  if (!/^\d+$/.test(number ?? "")) throw new Error("usage: select-build <build number>");
  const version = await inProgress(request);
  const builds = await latestBuilds(request, 20);
  const build = builds.find((b) => b.number === number && b.version === version.attributes.versionString);
  if (!build) throw new Error(`no build ${version.attributes.versionString} (${number}) in App Store Connect yet`);
  if (build.processing !== "VALID") throw new Error(`build ${number} is ${build.processing}; wait for VALID`);
  await request("PATCH", `/v1/appStoreVersions/${version.id}/relationships/build`, { data: { type: "builds", id: build.id } });
  say(`${version.attributes.versionString} now uses build ${number}`);
}

async function notes(request) {
  const text = reviewNotesFrom(await readFile(path.join(ROOT, "docs/store/listing.md"), "utf8"));
  const version = await inProgress(request);
  const detail = await request("GET", `/v1/appStoreVersions/${version.id}/appStoreReviewDetail`).catch(() => null);
  if (detail?.data) {
    await request("PATCH", `/v1/appStoreReviewDetails/${detail.data.id}`, {
      data: { type: "appStoreReviewDetails", id: detail.data.id, attributes: { notes: text } },
    });
  } else {
    await request("POST", "/v1/appStoreReviewDetails", {
      data: {
        type: "appStoreReviewDetails",
        attributes: { notes: text },
        relationships: { appStoreVersion: { data: { type: "appStoreVersions", id: version.id } } },
      },
    });
  }
  say(`review notes on ${version.attributes.versionString} set from listing.md §8 (${text.length} characters)`);
}

async function submit(request) {
  const version = await inProgress(request);
  if (!version.build) throw new Error("the version has no build; run select-build first");
  let submission = (await openSubmissions(request)).find((s) => OPEN_SUBMISSION_STATES.has(s.attributes.state));
  if (!submission) {
    submission = (
      await request("POST", "/v1/reviewSubmissions", {
        data: {
          type: "reviewSubmissions",
          attributes: { platform: "IOS" },
          relationships: { app: { data: { type: "apps", id: APP_ID } } },
        },
      })
    ).data;
  }
  const items = await request("GET", `/v1/reviewSubmissions/${submission.id}/items?include=appStoreVersion`);
  const hasVersion = items.data.some((i) => i.relationships?.appStoreVersion?.data?.id === version.id);
  if (!hasVersion) {
    await request("POST", "/v1/reviewSubmissionItems", {
      data: {
        type: "reviewSubmissionItems",
        relationships: {
          reviewSubmission: { data: { type: "reviewSubmissions", id: submission.id } },
          appStoreVersion: { data: { type: "appStoreVersions", id: version.id } },
        },
      },
    });
  }
  await request("PATCH", `/v1/reviewSubmissions/${submission.id}`, {
    data: { type: "reviewSubmissions", id: submission.id, attributes: { submitted: true } },
  });
  say(`submitted ${version.attributes.versionString} (${version.build.attributes.version}) for review, submission ${submission.id}`);
}

/** The highest build number Apple has for `version`, or 0. */
async function latestBuildNumber(request, version) {
  if (!version) throw new Error("usage: latest-build <version, e.g. 1.0.0>");
  const builds = await latestBuilds(request, 50);
  return Math.max(0, ...builds.filter((b) => b.version === version).map((b) => Number(b.number)));
}

async function devCertIds(request) {
  const res = await request("GET", `/v1/certificates?filter[certificateType]=${DEV_CERT_TYPES}&limit=200`);
  return res.data.map((c) => c.id);
}

async function revokeDevCerts(request, before) {
  if (before === undefined) throw new Error("usage: revoke-dev-certs <ids printed by dev-certs, comma-separated>");
  const created = newIds(before.split(",").filter(Boolean), await devCertIds(request));
  for (const id of created) await request("DELETE", `/v1/certificates/${id}`);
  say(`revoked ${created.length} development certificate(s) created by this run`);
}

async function main([command, arg]) {
  const request = client();
  switch (command) {
    case "status": return status(request);
    case "select-build": return selectBuild(request, arg);
    case "notes": return notes(request);
    case "submit": return submit(request);
    case "latest-build": return console.log(await latestBuildNumber(request, arg));
    case "dev-certs": return console.log((await devCertIds(request)).join(","));
    case "revoke-dev-certs": return revokeDevCerts(request, arg);
    default: throw new Error("usage: node scripts/asc.mjs status|select-build <n>|notes|submit|latest-build <v>|dev-certs|revoke-dev-certs <ids>");
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main(process.argv.slice(2))
    .then(async () => {
      if (process.env.GITHUB_STEP_SUMMARY && out.length) {
        const { appendFile } = await import("node:fs/promises");
        await appendFile(process.env.GITHUB_STEP_SUMMARY, `${out.join("\n")}\n`);
      }
    })
    .catch((error) => {
      console.error(`asc: ${error.message}`);
      process.exit(1);
    });
}
