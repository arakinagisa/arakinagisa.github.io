import { api, boot, reload, staff, client } from "./client.js";
import { forms } from "./data.js";
import { scale } from "/study/forms.js?v=4";
const root = document.getElementById("root");
function page(html) {
  root.innerHTML = '<main class="v5">' + html + "</main>";
}
function failure(e) {
  if (e.message === "expired") sessionStorage.removeItem("study5");
  page(
    "<h1>接続できませんでした</h1><p>実験用リンクをご確認ください。参加者は研究者用のログインと別のブラウザをご利用ください。</p><button>再接続</button>",
  );
  root.querySelector("button").onclick = reload;
}
function survey(s) {
  const questions = forms[s.ui === 2 ? s.gender : s.ui];
  const count = [0, 7, 6, 8][s.ui];
  page(`<small>${s.pid}　／　UI${s.ui}</small><h1>体験後の質問票</h1>
 <p>自身がマッチングアプリを利用する立場を想定して回答してください。</p>
 <p>判断できない場合・回答したくない場合は未回答でも構いません。</p>
 <form autocomplete="off">${questions
   .map(
     (text, i) => `<fieldset><legend>Q${i + 1}. ${text}</legend>
 ${i < count ? [...scale, "未回答"].map((label, j) => `<label><input type="radio" name="q${i}" value="${j === 5 ? "" : j + 1}">${j === 5 ? "" : j + 1 + "　"}${label}</label>`).join("") : `<textarea name="q${i}" maxlength="4000" aria-label="Q${i + 1}"></textarea>`}</fieldset>`,
   )
   .join("")}
 <p>自由記述には氏名や連絡先を入力しないでください。</p><p role="alert"></p><button>回答を送信する</button></form>`);
  const form = root.querySelector("form");
  form.onsubmit = async (e) => {
    e.preventDefault();
    const button = form.querySelector("button");
    if (button.disabled) return;
    const values = new FormData(form),
      get = (i) => values.get("q" + i);
    const data = {
      ratings: Array.from({ length: count }, (_, i) => Number(get(i)) || null),
      comment: get(count),
      overall: get(count + 1),
    };
    button.disabled = true;
    try {
      let saved;
      try {
        saved = await api("submit", data);
      } catch {
        saved = await api("status");
      }
      if (saved.pid !== s.pid || saved.ui !== s.ui + 1) throw Error();
      page(
        "<h1>回答を保存しました</h1>" +
          (saved.ui === 4
            ? "<p>これで実験は終了です。ご協力ありがとうございました。</p>"
            : "<button>UI" + saved.ui + "の体験に進む</button>"),
      );
      if (saved.ui < 4) root.querySelector("button").onclick = reload;
    } catch {
      form.querySelector("[role=alert]").textContent =
        "保存を確認できませんでした。入力内容を残しています。接続を確認し、再送信してください。";
      button.disabled = false;
    }
  };
}
async function start() {
  if (location.search === "?admin")
    return (await import("./admin.js")).admin(root, client);
  const s = await boot();
  if (s.stage === "done" || s.stage === "stopped") {
    page(
      s.stage === "done"
        ? "<h1>回答を保存しました</h1><p>これで実験は終了です。ご協力ありがとうございました。</p>"
        : "<h1>体験を中断しました</h1>",
    );
    if (!staff) sessionStorage.removeItem("study5");
    return;
  }
  if (s.stage === "survey" && !staff) {
    if (s.ui === 1) {
      page(
        '<button class="right">終了</button><h1>リアルタイムチャットが終了しました</h1><p>研究者の案内をお待ちください。</p>',
      );
      root.querySelector("button").onclick = () => survey(s);
    } else survey(s);
    return;
  }
  let last = Date.now();
  const check = setInterval(async () => {
    try {
      const now = await api("status");
      last = Date.now();
      if (
        now.pid !== s.pid ||
        now.channel !== s.channel ||
        now.stage !== s.stage
      )
        reload();
    } catch (e) {
      if (e.message === "expired" || Date.now() - last > 60000) {
        clearInterval(check);
        location.replace(location.pathname + (staff ? "?staff" : ""));
      }
    }
  }, 1800);
  if (staff && s.stage === "survey") {
    page(
      "<h1>" +
        s.pid +
        "　UI" +
        s.ui +
        "</h1><p>参加者が質問票に回答中です。</p>",
    );
    return;
  }
  const params = new URLSearchParams({
    room: "ui" + s.ui + "-" + s.pid.toLowerCase(),
    side: s.side,
    role: s.role,
    key: "session",
    k: "session",
  });
  history.replaceState(
    null,
    "",
    location.pathname + "?" + (staff ? "staff&" : "") + params,
  );
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = [
    "",
    "/ui1/assets/index-M2oTwYoD.css",
    "/ui2/assets/index-IE06NCyT.css",
    "/ui3/quick.css?v=cafe6",
  ][s.ui];
  document.head.append(link);
  await import("./chat" + s.ui + ".js");
  history.replaceState(null, "", location.pathname + (staff ? "?staff" : ""));
}
window.addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
start().catch(failure);
