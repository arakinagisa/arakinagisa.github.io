import { useEffect, useRef, useState } from "react";
import { mount, db, Survey, useSuiteWatch } from "suite-runtime";
import { ChatScreen, type Actions } from "./QuickDate";
import { ResearcherControls } from "./ResearcherControls";
import { adapt, type Snapshot } from "./quickDateAdapter";
import {
  room,
  token,
  researcher,
  sync,
  request,
  type Action,
} from "./quickDateApi";
import { ROOMS, pidOf, hm } from "./experiment";
import "./index.css";
import "./survey.css";

function App() {
  useSuiteWatch(sync ? pidOf(room) : null, 3);
  const [s, set] = useState<Snapshot | null>(null);
  const [error, warn] = useState("");
  const [busy, lock] = useState(false);
  const ref = useRef<Snapshot | null>(null);
  const channel = useRef<ReturnType<typeof db.channel> | null>(null);
  const shown = useRef<number | null>(null);
  const offset = useRef(0);
  const writes = useRef(0);
  const phase = s?.plan?.phase;
  const epoch = s?.epoch;
  async function run(action: Action, data?: object, version?: number) {
    const write = action !== "read";
    if (write) {
      writes.current++;
      lock(true);
    }
    try {
      const res = await request(action, write ? s : ref.current, data, version);
      if (write)
        void channel.current?.send({
          type: "broadcast",
          event: "sync",
          payload: {},
        });
      if ("reset" in res) {
        void run("read");
        return true;
      }
      const old = ref.current;
      if (
        old &&
        (res.epoch < old.epoch ||
          (res.epoch === old.epoch &&
            ((res.plan?.version ?? 0) < (old.plan?.version ?? 0) ||
              res.messages.length < old.messages.length)))
      )
        return true;
      offset.current = res.now - Date.now();
      ref.current = res;
      set(res);
      warn((prev) => (write || prev.startsWith("接続") ? "" : prev));
      return true;
    } catch {
      warn(
        write
          ? "操作を反映できませんでした。最新の予定を確認してください。"
          : "接続を再試行しています…",
      );
      if (write) void run("read");
      return false;
    } finally {
      if (write && !--writes.current) lock(false);
    }
  }
  useEffect(() => {
    const c = db.channel("quick:" + room);
    channel.current = c;
    const read = () => void run("read");
    c.on("broadcast", { event: "sync" }, read).subscribe();
    read();
    const id = setInterval(read, 3000);
    window.addEventListener("focus", read);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", read);
      void db.removeChannel(c);
    };
  }, []);
  useEffect(() => {
    if (!sync || phase !== "completed") return;
    let active = true;
    const id = setInterval(async () => {
      const { data } = await db.rpc<{ epoch: number }[]>(
        "exp_suite_questionnaire_export",
        { p_room: room },
      );
      if (active && data?.some((x) => Number(x.epoch) === epoch))
        location.replace("/admin/?results=" + pidOf(room));
    }, 2000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [epoch, phase]);
  useEffect(() => {
    if (researcher || phase !== "notified" || s?.plan?.seen) return;
    const id = setInterval(() => {
      if (!document.hidden && shown.current === epoch && !writes.current)
        void run("seen");
    }, 500);
    return () => clearInterval(id);
  }, [epoch, phase, s?.plan?.seen]);
  if (!s?.ready)
    return <main className="app-shell">{error || "接続を待っています…"}</main>;
  const controls = s.side === "researcher" && (
    <ResearcherControls
      busy={busy}
      phase={phase}
      seen={s.plan?.seen}
      run={run}
    />
  );
  if (s.legacy || !s.plan)
    return (
      <main className="app-shell">
        以前の体験が残っています。研究者にお知らせください。{controls}
        {error}
      </main>
    );
  if (s.side === "participant" && phase === "completed" && token)
    return (
      <Survey
        key={epoch}
        room={room}
        epoch={s.epoch}
        gender={s.participantGender}
        accessKey={token}
      />
    );
  const state = adapt(s);
  const conflict =
    "予定が更新されたか、接続に失敗しました。最新の予定をご確認ください。";
  const actions: Actions = {
    send: (body, id) => run("chat", { body, id }),
    propose: async (p) =>
      (await run("propose", {
        start: p.date + "T" + hm(p.start).padStart(5, "0"),
        hours: p.duration / 60,
      }))
        ? null
        : conflict,
    agree: async (id) => ((await run("agree", {}, id)) ? null : conflict),
    track: (event) => {
      if (event === "notification_shown") shown.current = s.epoch;
    },
  };
  return (
    <main className="app-shell">
      <div className="phone-stage">
        <ChatScreen
          key={epoch}
          state={state}
          me={s.side}
          nowMs={() => Date.now() + offset.current}
          actions={actions}
          notes={
            error && (
              <button
                role="alert"
                className="conn-note"
                onClick={() => warn("")}
              >
                {error}
              </button>
            )
          }
          onEndByParticipant={
            s.side === "participant"
              ? () => {
                  if (confirm("体験を中断しますか？ この回は再開できません。"))
                    void run("interrupt");
                }
              : undefined
          }
          exitNote={
            <p className="qd-finish-note">
              参加者の画面に質問票が表示されています。
            </p>
          }
        />
      </div>
      {controls}
    </main>
  );
}
mount(
  ROOMS.includes(room) && (researcher || token) ? (
    <App />
  ) : (
    "実験用のリンクから開いてください。"
  ),
);
