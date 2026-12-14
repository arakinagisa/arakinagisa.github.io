// Deploy from the repository root. Only the caller's Supabase JWT is used.
import { cells, headers, tabs } from "../../../study5/data.js";
const cors = {
  "Access-Control-Allow-Origin":
    Deno.env.get("STUDY_ORIGIN") || "https://arakinagisa.github.io",
  "Access-Control-Allow-Headers":
    "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) =>
  Response.json(body, { headers: cors, status });
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return reply({}, 405);
  const authorization = req.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return reply({}, 401);
  try {
    const url = Deno.env.get("STUDY_SCRIPT_URL"),
      secret = Deno.env.get("STUDY_HMAC");
    if (
      !url?.match(/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/) ||
      !secret ||
      secret.length < 40
    )
      throw Error();
    // PostgREST validates the JWT. The RPC also verifies membership of exp_researchers.
    const res = await fetch(
      Deno.env.get("SUPABASE_URL") + "/rest/v1/rpc/study5_admin",
      {
        method: "POST",
        headers: {
          authorization,
          apikey: Deno.env.get("SUPABASE_ANON_KEY")!,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ op: "export" }),
      },
    );
    if (!res.ok) return reply({}, 403);
    const rows = await res.json();
    const payload = JSON.stringify({
      at: Date.now(),
      nonce: crypto.randomUUID(),
      tabs,
      headers,
      rows: rows.map((row: { ui: number }) => ({
        ui: row.ui,
        values: cells(row),
      })),
    });
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      enc.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const mac = btoa(
      String.fromCharCode(
        ...new Uint8Array(
          await crypto.subtle.sign("HMAC", key, enc.encode(payload)),
        ),
      ),
    );
    const response = await fetch(url, {
      method: "POST",
      body: JSON.stringify({ payload, mac }),
      headers: { "Content-Type": "application/json" },
    });
    const data = await response.json();
    if (
      !response.ok ||
      !data.results ||
      Object.keys(data.results).length !== rows.length
    )
      throw Error();
    return reply(data);
  } catch {
    return reply({ error: "sync_failed" }, 502);
  }
});
