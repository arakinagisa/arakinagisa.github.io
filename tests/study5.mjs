// Node 24, @electric-sql/pglite. Isolated memory DB, no external requests.
import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { csv, cells, tabs, headers, forms } from "../study5/data.js";
const db = new PGlite();
await db.exec(`create schema auth;create role anon;create role authenticated;
create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('test.id',true),'')::uuid $$;
create function exp_is_researcher() returns boolean language sql as $$select auth.uid()='a1111111-1111-1111-1111-111111111111'$$;`);
await db.exec(fs.readFileSync("tests/fixtures/ui2.sql", "utf8"));
await db.exec(fs.readFileSync("migrations/study5.sql", "utf8"));
async function call(sql, args, admin) {
  await db.query("select set_config('test.id',$1,false)", [
    admin ? "a1111111-1111-1111-1111-111111111111" : "",
  ]);
  await db.exec("set role " + (admin ? "authenticated" : "anon"));
  try {
    return (await db.query(sql, args)).rows[0].v;
  } finally {
    await db.exec("reset role");
  }
}
const admin = (op, id = null, g = null) =>
  call("select study5_admin($1,$2,$3) v", [op, id, g], true);
const key = await admin("start", "P01", "female");
let channel = null;
const run = (op, data = {}, k = key) =>
  call("select study5_run($1,$2,$3,$4) v", [k, op, channel, data], k === null);
const first = await run("status");
channel = first.channel;
assert.match(first.wire, /^[a-f0-9]{64}$/);
assert.equal((await run("status", {}, null)).wire, first.wire);
assert.equal((await run("read", {}, null)).wire, null);
await assert.rejects(run("status", {}, "P02"));
await assert.rejects(call("select study5_admin($1) v", ["export"], false));
await assert.rejects(call("select * from study5_answers", [], false));
await assert.rejects(run("submit", { ratings: Array(7).fill(1) }));
assert.equal((await run("read", {}, null)).state.opened, undefined);
const opened = (await run("read")).state.opened;
assert.ok(opened > 0);
assert.equal((await run("read", {}, null)).state.opened, opened);
await run("send", { body: "temporary", id: "one" });
await assert.rejects(run("finish"));
await run("consent");
await run("consent", {}, null);
await run("typing");
await db.exec("update study5_live set state=jsonb_set(state,'{start}','0')");
assert.equal((await run("read")).stage, "survey");
assert.equal(
  (await db.query("select state::text v from study5_live")).rows[0].v,
  "{}",
);
for (const rating of [0, 6, -1, 2.3, "1", true])
  await assert.rejects(run("submit", { ratings: Array(7).fill(rating) }));
const one = {
  ratings: [null, 1, 2, 3, 4, 5, null],
  comment: '=1+1,"test"\n次の行',
};
await assert.rejects(run("submit", one, null));
const two = await run("submit", one);
await assert.rejects(run("submit", one));
channel = two.channel;
await assert.rejects(run("finish"));
const intro = (await run("read")).state.intro;
assert.deepEqual(intro.map(x => x.sp), ["day", "male", "female", "male", "day"]);
assert.equal(intro[4].body, "2日目");
const invite = { id: "invite", body: "今度良かったらカフェに行きませんか？" };
assert.equal((await run("send", invite)).result, "blocked");
assert.equal((await run("send", { id: "normal", body: "出会いたい" })).result, "ok");
await run("intent", { on: true });
assert.equal((await run("send", invite)).result, "blocked");
assert.equal((await run("intent", { on: true }, null)).state.unlock_seq, 1);
const sent = (await run("send", invite)).state.messages;
assert.deepEqual(sent.map(x => x.inv), [false, true]);
assert.equal((await run("intent", { on: false })).state.relock_seq, 1);
assert.equal((await run("send", { ...invite, id: "again" })).result, "blocked");
assert.equal((await db.query("select state ? 'intro' v from study5_live")).rows[0].v, false);
await run("finish");
const three = await run("submit", { ratings: Array(6).fill(null) });
channel = three.channel;
await run("send", { id: "test", body: "一時データ" });
await run("reset", {}, null);
await assert.rejects(run("read"));
channel = (await run("status")).channel;
await run("invite", {id:"offer", body:"今度、カフェで1時間だけでもお話ししませんか？"});
const day = {start:"2026-12-20T13:00", count:2, agreed:true};
await assert.rejects(run("day", {...day,count:1}, null));
await run("send",{id:"reply",body:"1時間でお願いします"},null);
await assert.rejects(run("day",{...day, agreed:false},null));
await assert.rejects(run("day",day));
await assert.rejects(run("day",{...day,count:1},null));
assert.equal((await run("day",day,null)).state.plan.end,"2026-12-20T14:00");
await assert.rejects(run("finish"));
await run("notify",{},null);
await assert.rejects(run("finish"));
await run("seen");
await assert.rejects(run("finish",{},null));
assert.equal((await run("finish")).stage,"survey");
await admin("close", "P01");
const rows = await admin("export");
assert.equal(rows.length, 2);
assert.deepEqual(rows[0].ratings, one.ratings);
assert.equal(rows[1].variant, "女性用");
assert.deepEqual(rows[1].ratings, Array(6).fill(null));
await assert.rejects(admin("start", "P01", "male"));
for (const ui of [1,2]) {
  const k = await admin("start", "P10", "male");
  channel = (await run("status",{},k)).channel;
  if (ui===2) {
    await run("consent",{},k);
    await run("consent",{},null);
    await run("typing",{},k);
    await db.exec("update study5_live set state=jsonb_set(state,'{start}','0')");
    await run("read",{},k);
    channel = (await run("submit",{ratings:Array(7).fill(null)},k)).channel;
  }
  await run("send",{id:"temp",body:"一時データ"},k);
  assert.equal((await run("interrupt",{},k)).stage,"stopped");
  assert.deepEqual((await db.query("select state from study5_live")).rows[0].state,{});
  await assert.rejects(run("submit",{ratings:Array(6).fill(null)},k));
  assert.equal((await admin("export","P10")).length,ui-1);
  await admin("close","P10");
  await assert.rejects(run("status",{},k));
}
await admin("start", "P09", "male");
await assert.rejects(run("status"));
assert.deepEqual(await admin("export", "P09"), []);
rows.push({
  pid: "P01",
  ui: 3,
  submitted_at: "2026-01-01T15:00:00Z",
  ratings: Array(8).fill(1),
  overall: "+test",
});
assert.equal(cells(rows[2])[1], "2026-01-02 00:00:00");
assert.equal(csv(1, rows).charCodeAt(0), 65279);
assert.ok(csv(1, rows).includes('"\'=1+1,""test""\n次の行"'));
assert.deepEqual(
  rows.map((r) => cells(r).length),
  [10, 10, 12],
);
assert.deepEqual(
  Object.values(forms)
    .map((q) => q.length)
    .sort(),
  [10, 7, 7, 8],
);
const sheets = headers.map((h) => [h]);
let fail = true;
const index = (range) => tabs.indexOf(range.split("'")[1]);
const Values = {
  get: (id, range) => ({ values: structuredClone(sheets[index(range)]) }),
  update: (row, id, range, opts) => {
    assert.equal(opts.valueInputOption, "RAW");
    const i = index(range);
    assert.ok(i >= 0);
    if (fail && i === 1) throw Error();
    sheets[i].push(...row.values);
  },
};
const reconcile = vm.runInNewContext(
  fs.readFileSync("google/Study5.gs", "utf8") + "\nreconcile",
  { Sheets: { Spreadsheets: { Values } } },
);
const sync = () =>
  reconcile("mock", {
    headers,
    tabs,
    rows: rows.map((r) => ({ ui: r.ui, values: cells(r) })),
  });
assert.throws(sync);
fail = false;
assert.deepEqual(Object.values(sync()), ["ok", "ok", "ok"]);
sync();
assert.deepEqual(
  sheets.map((x) => x.length),
  [2, 2, 2],
);
sheets[0][1][2] = 5;
assert.equal(sync()["P01:1"], "conflict");
assert.equal(sheets[0][1][2], 5);
await db.close();
console.log("study5 isolated checks passed");
