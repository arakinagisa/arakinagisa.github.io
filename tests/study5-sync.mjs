// Exercise the signed round trip without making network requests.
import { stripTypeScriptTypes } from "node:module";
import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import { createHmac, randomBytes } from "node:crypto";
import { cells, tabs, headers } from "../study5/data.js";
const nonce = new Map(),
  secret = randomBytes(32).toString("hex");
const id = "test",
  hook = "https://script.google.com/macros/s/test/exec";
let writes = 0,
  seen,
  handler;
const post = vm.runInNewContext(
  fs.readFileSync("google/Study5.gs", "utf8") + "\ndoPost",
  {
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => (k === "STUDY_HMAC" ? secret : id),
      }),
    },
    ContentService: {
      MimeType: {},
      createTextOutput: (t) => ({ setMimeType: () => JSON.parse(t) }),
    },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    CacheService: {
      getScriptCache: () => ({
        get: (k) => nonce.get(k),
        put: (k) => nonce.set(k, true),
      }),
    },
    Utilities: {
      Charset: {},
      base64Encode: (b) => b.toString("base64"),
      computeHmacSha256Signature: (t, k) =>
        createHmac("sha256", k).update(t).digest(),
    },
    Sheets: {
      Spreadsheets: {
        Values: {
          get: (_, r) => ({ values: [headers[tabs.indexOf(r.split("'")[1])]] }),
          update: ({ values }) => {
            if (values[0].at(-1) === "=日本語") writes++;
          },
        },
      },
    },
  },
);
const env = {
  STUDY_HMAC: secret,
  STUDY_SCRIPT_URL: hook,
  SUPABASE_URL: "https://example.invalid",
};
const rows = [
  {
    pid: "P01",
    ui: 1,
    submitted_at: "2026-01-01T09:00:00Z",
    ratings: [1, 2, 3, 4, 5, null, null],
    comment: "=日本語",
  },
];
const invoke = (body) =>
  post({ postData: { contents: body, length: body.length } });
const fetch = async (url, req) => {
  if (url === hook) {
    seen = req.body;
    return Response.json(invoke(seen));
  }
  assert.equal(url, env.SUPABASE_URL + "/rest/v1/rpc/study5_admin");
  return req.headers.authorization === "Bearer test"
    ? Response.json(rows)
    : new Response(null, { status: 403 });
};
const Deno = { env: { get: (k) => env[k] }, serve: (fn) => (handler = fn) };
const code = stripTypeScriptTypes(
  fs.readFileSync("supabase/functions/study5-sync/index.ts", "utf8"),
).replace(/^import .*;/m, "");
vm.runInNewContext(code, {
  Deno,
  crypto,
  TextEncoder,
  Response,
  fetch,
  btoa,
  cells,
  tabs,
  headers,
});
const request = (t) =>
  handler(
    new Request("https://example.invalid", {
      method: "POST",
      headers: { authorization: t },
    }),
  );
assert.equal((await request("")).status, 401);
assert.equal((await request("Bearer invalid")).status, 403);
assert.equal((await request("Bearer test")).status, 200);
assert.equal(invoke(seen).error, "rejected");
assert.equal(invoke(seen.replace("P01", "P02")).error, "rejected");
assert.equal(writes, 1);
console.log("Signed sync, invalid caller, tamper and replay checks passed");
