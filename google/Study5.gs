// Standalone Apps Script, advanced Sheets service v4 enabled. No anonymous writes.
function doPost(e) {
  const respond = (x) =>
    ContentService.createTextOutput(JSON.stringify(x)).setMimeType(
      ContentService.MimeType.JSON,
    );
  try {
    const props = PropertiesService.getScriptProperties();
    const secret = props.getProperty("STUDY_HMAC"),
      id = props.getProperty("STUDY_SHEET_ID");
    if (!id || !secret || secret.length < 40 || e.postData.length > 2000000)
      throw Error();
    const { payload, mac } = JSON.parse(e.postData.contents);
    const expected = Utilities.base64Encode(
      Utilities.computeHmacSha256Signature(
        payload,
        secret,
        Utilities.Charset.UTF_8,
      ),
    );
    if (typeof mac !== "string" || mac.length !== expected.length)
      throw Error();
    let diff = 0;
    for (let i = 0; i < mac.length; i++)
      diff |= mac.charCodeAt(i) ^ expected.charCodeAt(i);
    if (diff) throw Error();
    const data = JSON.parse(payload);
    if (
      !Number.isFinite(data.at) ||
      Math.abs(Date.now() - data.at) > 120000 ||
      !data.nonce
    )
      throw Error();
    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      const cache = CacheService.getScriptCache();
      if (cache.get(data.nonce)) throw Error();
      cache.put(data.nonce, "1", 300);
      return respond({ results: reconcile(id, data) });
    } finally {
      lock.releaseLock();
    }
  } catch {
    return respond({ error: "rejected" });
  }
}
function reconcile(id, data) {
  const tabs = ["02_UI1回答", "03_UI2回答", "04_UI3回答"];
  const results = {};
  for (let ui = 1; ui <= 3; ui++) {
    const name = tabs[ui - 1],
      end = ui === 3 ? "L" : "J",
      header = data.headers[ui - 1];
    if (name !== data.tabs[ui - 1] || header.length !== (ui === 3 ? 12 : 10))
      throw Error();
    const range = "'" + name + "'!A1:" + end;
    const table =
      Sheets.Spreadsheets.Values.get(id, range, {
        valueRenderOption: "FORMULA",
      }).values || [];
    if (!header.every((h, i) => h === table[0]?.[i])) throw Error();
    for (const row of data.rows.filter((r) => r.ui === ui)) {
      const values = row.values,
        pid = values[0],
        key = pid + ":" + ui;
      if (!/^P(0[1-9]|10)$/.test(pid) || values.length !== header.length)
        throw Error();
      const hits = table.filter(
        (r) =>
          String(r[0] || "")
            .trim()
            .toUpperCase() === pid,
      );
      if (hits.length) {
        results[key] =
          hits.length === 1 && values.every((v, i) => v === (hits[0][i] ?? ""))
            ? "ok"
            : "conflict";
        continue;
      }
      const n = table.length + 1;
      Sheets.Spreadsheets.Values.update(
        { values: [values] },
        id,
        "'" + name + "'!A" + n + ":" + end + n,
        { valueInputOption: "RAW" },
      );
      table.push(values);
      results[key] = "ok";
    }
  }
  return results;
}
