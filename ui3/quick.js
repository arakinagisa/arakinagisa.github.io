const times = Array.from(
  { length: 48 },
  (_, i) => String(i >> 1).padStart(2, "0") + (i % 2 ? ":30" : ":00"),
);
function endLabel(time, hours) {
  const i = times.indexOf(time) + 2 * hours;
  return (i >= 48 ? "翌日 " : "") + times[i % 48];
}
export function quickApp(
  React,
  db,
  room,
  token,
  params,
  people,
  Avatar,
  Survey,
  watch,
) {
  const { createElement: h, useEffect, useRef, useState } = React;
  const admin = params.get("side") === "researcher",
    sync = admin && params.has("sync");
  return function App() {
    watch(sync ? room.slice(-3).toUpperCase() : null, 3);
    const [state, set] = useState(null),
      [error, warn] = useState(""),
      [busy, lock] = useState(false);
    const [edit, change] = useState(null),
      [draft, type] = useState(""),
      [profile, show] = useState(false);
    const current = useRef(),
      channel = useRef(),
      pending = useRef(false),
      list = useRef(),
      form = useRef(),
      message = useRef();
    const q = state?.plan,
      phase = q?.phase,
      epoch = state?.epoch,
      count = state?.messages?.length;
    async function request(
      action = "read",
      data = {},
      version = current.current?.plan?.version,
    ) {
      const write = action !== "read";
      if (write && pending.current) return;
      if (write) {
        pending.current = true;
        lock(true);
      }
      try {
        const { data: s, error: e } = await db.rpc("quick_date", {
          p_room: room,
          p_token: token,
          p_action: action,
          p_epoch: current.current?.epoch ?? null,
          p_version: version ?? null,
          p_data: data,
        });
        if (e) throw e;
        if (write)
          channel.current?.send({
            type: "broadcast",
            event: "sync",
            payload: {},
          });
        if (s.reset) {
          await request();
          return;
        }
        const old = current.current;
        if (
          old &&
          (s.epoch < old.epoch ||
            (s.epoch === old.epoch &&
              ((s.plan?.version ?? 0) < (old.plan?.version ?? 0) ||
                s.messages.length < old.messages.length)))
        )
          return;
        if (
          old?.plan?.version !== s.plan?.version &&
          s.plan?.phase !== "proposed"
        )
          change(null);
        if (old?.epoch !== s.epoch) {
          change(null);
          type("");
          show(false);
          message.current = null;
        }
        current.current = s;
        set(s);
        if (action === "chat") {
          type("");
          message.current = null;
        }
        if (action === "propose") change(null);
        warn((previous) =>
          write || previous.startsWith("接続") ? "" : previous,
        );
      } catch (e) {
        warn(
          write
            ? "操作を反映できませんでした。最新の予定を確認してください。"
            : "接続できません。再試行しています。",
        );
        if (write) {
          change(null);
          void request();
        }
      } finally {
        if (write) {
          pending.current = false;
          lock(false);
        }
      }
    }
    useEffect(() => {
      const c = db.channel("quick:" + room);
      channel.current = c;
      const read = () => void request();
      c.on("broadcast", { event: "sync" }, read).subscribe();
      read();
      const id = setInterval(read, 3000);
      window.addEventListener("focus", read);
      return () => {
        clearInterval(id);
        window.removeEventListener("focus", read);
        db.removeChannel(c);
      };
    }, []);
    useEffect(() => {
      if (!sync || phase !== "completed") return;
      let active = true;
      const id = setInterval(async () => {
        const { data } = await db.rpc("exp_suite_questionnaire_export", {
          p_room: room,
        });
        if (active && data?.some((x) => Number(x.epoch) === epoch))
          location.replace("/admin/?results=" + room.slice(-3).toUpperCase());
      }, 2000);
      return () => {
        active = false;
        clearInterval(id);
      };
    }, [phase, epoch]);
    useEffect(() => {
      if (phase !== "notified" || admin || q.seen) return;
      const id = setInterval(() => {
        if (document.visibilityState === "visible") void request("seen");
      }, 1000);
      return () => clearInterval(id);
    }, [phase, q?.seen, epoch]);
    useEffect(() => {
      if (list.current) list.current.scrollTop = list.current.scrollHeight;
    }, [count, epoch]);
    useEffect(() => {
      if (q)
        list.current
          ?.querySelector(".check-card")
          ?.scrollIntoView({ block: "nearest" });
    }, [q?.version]);
    useEffect(() => {
      if (edit) form.current?.showModal();
    }, [!!edit]);
    const div = (className, ...kids) => h("div", { className }, ...kids);
    const btn = (label, onClick, disabled = false, cls = "plan-cta") =>
      h(
        "button",
        { type: "button", className: cls, onClick, disabled: busy || disabled },
        label,
      );
    const reset = () => {
      if (
        confirm(
          "この実験回を終了し、UI③を初期化しますか？ 過去の記録は残ります。",
        )
      )
        request("reset");
    };
    if (!state?.ready) return div("qd-wait", error || "接続を待っています…");
    const side = state.side,
      other = side === "participant" ? "researcher" : "participant",
      researcher = side === "researcher";
    if (state.legacy)
      return div(
        "qd-wait",
        "以前の体験が残っています。研究者にお知らせください。",
        researcher && btn("UI③を初期化する", reset),
        error,
      );
    if (phase === "completed" && !researcher)
      return h(Survey, {
        room,
        epoch,
        accessKey: token,
        gender: state.participantGender,
        key: epoch,
      });
    const peer =
      people[
        researcher
          ? state.participantGender
          : state.participantGender === "female"
            ? "male"
            : "female"
      ];
    const open = () =>
      change({
        date: q.start?.slice(0, 10) || "",
        time: q.start?.slice(11) || "13:00",
        hours: q.hours || 1,
        version: q.version,
      });
    const field = (k) => ({
      value: edit[k],
      onChange: (e) => change({ ...edit, [k]: e.target.value }),
    });
    const active = ["suggested", "proposed"].includes(phase);
    const ended = phase === "completed";
    const info =
      phase === "notified"
        ? "デート当日　" + endLabel(q.start.slice(11), q.hours)
        : phase === "day"
          ? "デート当日　" + q.start.slice(11)
          : ended
            ? "体験は終了しました"
            : active
              ? "Quick初デート"
              : "デートの予定が決まりました";
    const notice =
      phase === "notified" &&
      h(
        "aside",
        { role: "status", className: "qd-note" },
        h("small", null, "Quick初デート　" + q.end.slice(11)),
        h("strong", null, "時間になりました！"),
        "この後の予定は、お二人で決めましょう。",
      );
    const card = div(
      "check-card qd-card",
      div("check-title", info),
      !q.start
        ? div("check-lead", "1〜2時間の初デートをしませんか？")
        : div(
            "qd-plan",
            q.start.slice(0, 10).replaceAll("-", " / "),
            h(
              "strong",
              null,
              q.start.slice(11) + " 〜 " + endLabel(q.start.slice(11), q.hours),
            ),
            "滞在時間　" + q.hours + "時間",
          ),
      q.start &&
        div(
          "qd-status",
          ...[
            [side, "あなた"],
            [other, "お相手"],
          ].map(([key, label]) =>
            h(
              "span",
              { className: q[key] ? "yes" : "" },
              label + (q[key] ? " ✓ 同意済み" : "　確認待ち"),
            ),
          ),
        ),
      !ended &&
        phase !== "notified" &&
        div(
          "check-lead",
          (q.end ? endLabel(q.start.slice(11), q.hours) : "終了時刻") +
            "になると、お二人に同時に通知が届きます。",
        ),
      phase === "proposed" &&
        btn(
          q[side] ? "お相手の同意を待っています" : "この予定に同意する",
          () => request("agree"),
          q[side],
        ),
      active &&
        btn(
          q.start ? "日時・滞在時間を変更する" : "日時と時間を提案する",
          open,
          false,
          q.start ? "qd-link" : "plan-cta",
        ),
    );
    const controls =
      researcher &&
      div(
        "qd-controls",
        div(
          "qd-row",
          "研究者用",
          btn("UI③を初期化する", reset, false, "qd-link"),
        ),
        phase === "confirmed" && btn("デート当日に進む", () => request("day")),
        phase === "day" && btn("終了時刻まで進める", () => request("notify")),
        phase === "notified" &&
          btn(
            q.seen ? "体験を終了する" : "参加者の通知表示を待っています",
            () => {
              if (confirm("体験を終了し、質問票に進みますか？"))
                request("finish");
            },
            !q.seen,
          ),
      );
    return h(
      "main",
      { className: "app-shell qd" },
      div(
        "phone-stage",
        h(
          "section",
          { className: "phone" },
          h(
            "header",
            { className: "chat-header" },
            btn(
              [h(Avatar, { key: 1, person: peer, small: true }), peer.name],
              () => show(true),
              false,
              "profile profile-button",
            ),
          ),
          notice,
          error &&
            div(
              "conn-note",
              error,
              btn("閉じる", () => warn(""), false, "qd-link"),
            ),
          h(
            "div",
            { className: "message-list", ref: list },
            ...[
              ["male", "今度、会いませんか？"],
              ["female", "いいですね！ぜひ😊"],
              ["male", "日程どうしましょうか？"],
            ].map(([gender, text]) =>
              div(
                "message-row " + (peer === people[gender] ? "" : "mine"),
                div("bubble", text),
              ),
            ),
            card,
            ...state.messages.map((m) =>
              div(
                "message-row " + (m.side === side ? "mine" : ""),
                div(
                  "",
                  div("bubble post-result-bubble", m.body),
                  div(
                    "message-time",
                    new Date(m.sentAt).toLocaleTimeString("ja-JP", {
                      hour: "2-digit",
                      minute: "2-digit",
                    }),
                  ),
                ),
              ),
            ),
          ),
          !ended &&
            h(
              "form",
              {
                className: "composer",
                onSubmit: (e) => {
                  e.preventDefault();
                  if (!draft.trim()) return;
                  if (message.current?.body !== draft)
                    message.current = { body: draft, id: crypto.randomUUID() };
                  request("chat", message.current);
                },
              },
              h("textarea", {
                value: draft,
                rows: 1,
                maxLength: 2000,
                disabled: busy,
                placeholder: "メッセージを入力",
                onChange: (e) => type(e.target.value),
                onKeyDown: (e) => {
                  if (
                    e.key === "Enter" &&
                    !e.shiftKey &&
                    !e.nativeEvent.isComposing &&
                    e.keyCode !== 229
                  ) {
                    e.preventDefault();
                    e.target.form.requestSubmit();
                  }
                },
              }),
              h(
                "button",
                {
                  className: "send-button",
                  disabled: busy || !draft.trim(),
                  "aria-label": "送信",
                },
                "↑",
              ),
            ),
          controls,
        ),
      ),
      edit &&
        h(
          "dialog",
          { ref: form, className: "qd-dialog", onCancel: () => change(null) },
          h(
            "form",
            {
              onSubmit: (e) => {
                e.preventDefault();
                request(
                  "propose",
                  { start: edit.date + "T" + edit.time, hours: +edit.hours },
                  edit.version,
                );
              },
            },
            h("h2", null, "Quick初デート"),
            h(
              "label",
              null,
              "日付",
              h("input", { type: "date", required: true, ...field("date") }),
            ),
            h(
              "label",
              null,
              "開始時刻（日本時間）",
              h(
                "select",
                field("time"),
                ...times.map((t) => h("option", { key: t }, t)),
              ),
            ),
            h(
              "label",
              null,
              "滞在時間",
              h(
                "select",
                field("hours"),
                ...[1, 2].map((x) =>
                  h("option", { key: x, value: x }, x + "時間"),
                ),
              ),
            ),
            div("qd-plan", "終了予定時刻　" + endLabel(edit.time, edit.hours)),
            q.start &&
              h("small", null, "再提案すると、お二人の同意が解除されます。"),
            h(
              "button",
              { className: "plan-cta", disabled: busy },
              "この内容で提案する",
            ),
            btn("キャンセル", () => change(null), false, "qd-link"),
          ),
        ),
      profile &&
        div(
          "modal-layer profile-layer",
          div(
            "invite-card profile-card",
            h(Avatar, { person: peer }),
            h("strong", null, peer.label),
            h("p", null, peer.hobby),
            h("p", null, peer.bio),
            btn("閉じる", () => show(false)),
          ),
        ),
    );
  };
}
