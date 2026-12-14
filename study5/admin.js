import { csv, tabs } from "./data.js";
export async function admin(root, client) {
  const ids = Array.from(
    { length: 10 },
    (_, i) => "P" + String(i + 1).padStart(2, "0"),
  );
  const call = async (op, id = null, gender_code = null) => {
    const { data, error } = await client.rpc("study5_admin", {
      op,
      id,
      gender_code,
    });
    if (error)
      throw Error(
        "操作できません。ログイン状態・実験中のID・回答済みの区分を確認してください。",
      );
    return data;
  };
  let status;
  try {
    status = await call("status");
  } catch {
    root.innerHTML =
      '<main class="v5"><h1>本実験の管理</h1><p>研究者としてログインし、このページを再読み込みしてください。接続できない場合はSQL設定をご確認ください。</p><a href="/admin/" target="_blank" rel="noopener">研究者ログイン</a></main>';
    return;
  }
  root.innerHTML = `<main class="v5"><small>卒業研究　／　本実験 v5</small><h1>回答の保存確認</h1>
 <p>Googleフォームで同意と事前アンケートを確認してから開始してください。</p>
 <label>参加者ID <select id="pid">${ids.map((id) => "<option>" + id + "</option>").join("")}</select></label>
 <label>UI②の質問票区分 <select id="gender"><option value="">選択してください</option><option value="male">男性用</option><option value="female">女性用</option></select></label>
 <button id="start">専用リンクを発行</button><div id="invite" hidden><textarea readonly aria-label="参加者専用リンク"></textarea><button id="copy">リンクをコピー</button></div>
 <section><b id="active"></b><div id="progress"></div>
 <a href="./?staff" id="join" target="_blank" rel="noopener">相手役の画面を開く</a>
 <button id="close">一時データを消去して閉じる</button></section>
 <section><h2>Google スプレッドシート</h2>
 <button id="sync">保存済みの全回答を連携・再照合</button>
 <p id="report" role="status">未確認</p></section>
 <section><h2>質問票 CSV</h2><select id="scope" aria-label="出力範囲"><option>選択中のID</option><option>全参加者</option></select>
 ${tabs.map((_, i) => '<button data-ui="' + (i + 1) + '">UI' + (i + 1) + "</button>").join("")}</section><p role="alert"></p></main>`;
  const $ = (s) => root.querySelector(s),
    pid = $("#pid"),
    gender = $("#gender"),
    alert = $("[role=alert]");
  if (status.session) pid.value = status.session.pid;
  const variant = (g) => (g === "female" ? "女性用" : "男性用");
  function defaultGender() {
    const saved = status.saved.find(x => x.pid === pid.value && x.ui === 2);
    gender.value = saved ? (saved.variant === "男性用" ? "male" : "female")
      : Number(pid.value.slice(1)) <= 5 ? "male" : "female";
  }
  defaultGender();
  let synced = {};
  function show() {
    const active = status.session,
      same = active?.pid === pid.value;
    const saved = status.saved.filter((x) => x.pid === pid.value);
    $("#active").textContent = active
      ? active.pid +
        " ・ " +
        variant(active.gender) +
        " ・ " +
        {
          done: "全回答保存済み",
          survey: "質問票に回答中",
          chat: "UI" + active.ui + " 体験",
          stopped: "中断",
        }[active.stage]
      : "実験中の参加者なし";
    $("#join").hidden = !same || active.ui > 3 || active.stage === "stopped";
    $("#close").disabled = !same;
    $("#start").disabled = !!active || saved.length === 3;
    gender.disabled = !!active;
    if (same) gender.value = active.gender;
    $("#progress").textContent =
      pid.value +
      "　" +
      [1, 2, 3]
        .map((ui) => {
          const row = saved.find((r) => r.ui === ui);
          return (
            "UI" +
            ui +
            " " +
            (row
              ? "保存済み " +
                (row.variant || "") +
                "（" +
                (synced[pid.value + ":" + ui] || "連携未確認") +
                "）"
              : "未保存")
          );
        })
        .join("　");
    if (!same) {
      $("#invite").hidden = true;
      $("textarea").value = "";
    }
  }
  function bind(el, task) {
    el.onclick = async () => {
      if (el.dataset.pending) return;
      el.dataset.pending = "1";
      alert.textContent = "";
      try {
        await task();
      } catch (e) {
        alert.textContent = e.message;
      } finally {
        delete el.dataset.pending;
      }
    };
  }
  async function refresh() {
    status = await call("status");
    show();
  }
  pid.onchange = () => {
    defaultGender();
    show();
  };
  bind($("#start"), async () => {
    if (!gender.value) throw Error("質問票区分を選んでください。");
    const id = pid.value;
    if (
      !confirm(
        id +
          "・" +
          variant(gender.value) +
          " の同意と事前アンケートを確認しましたか？",
      )
    )
      return;
    const key = await call("start", id, gender.value);
    pid.value = id;
    $("textarea").value = location.origin + location.pathname + "#" + key;
    $("#invite").hidden = false;
    await refresh();
  });
  bind($("#copy"), async () =>
    navigator.clipboard.writeText($("textarea").value),
  );
  bind($("#close"), async () => {
    if (
      confirm(
        pid.value +
          " の専用リンクを失効させ、進行中の体験と一時チャットを消去します。未送信の回答は失われます。保存済みの回答は残ります。",
      )
    ) {
      await call("close", pid.value);
      await refresh();
    }
  });
  bind($("#sync"), async () => {
    synced = {};
    show();
    $("#report").textContent = "連携中…";
    const { data, error } = await client.functions.invoke("study5-sync", {
      body: {},
    });
    if (error || !data?.results) {
      $("#report").textContent =
        "連携失敗。回答は保存済みです。設定を確認して再実行してください。";
      return;
    }
    const conflicts = [];
    for (const [key, value] of Object.entries(data.results)) {
      synced[key] = value === "ok" ? "連携済み" : "不一致";
      if (value !== "ok") conflicts.push(key);
    }
    $("#report").textContent = conflicts.length
      ? "上書きせず保留 " + conflicts.join("、")
      : Object.keys(synced).length + "件を照合しました。";
    await refresh();
  });
  root.querySelectorAll("[data-ui]").forEach((b) =>
    bind(b, async () => {
      const id = $("#scope").selectedIndex ? null : pid.value,
        ui = Number(b.dataset.ui);
      const rows = await call("export", id);
      const link = document.createElement("a");
      link.download = tabs[ui - 1] + "_" + (id || "全員") + ".csv";
      link.href = URL.createObjectURL(
        new Blob([csv(ui, rows)], { type: "text/csv;charset=utf-8" }),
      );
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    }),
  );
  show();
  setInterval(
    () =>
      refresh().catch(() => {
        alert.textContent =
          "保存状況を取得できません。再読み込みしてください。";
      }),
    4000,
  );
}
