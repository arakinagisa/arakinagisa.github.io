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
import { ROOMS, pidOf, scheduleDialogue, meetingDialogue, NOTIFY_DELAY, DEMO_START, DAY_DELAY } from "./experiment";
import { prepareChime, playChime } from "./chime";
import "./index.css";
import "./survey.css";

function App() {
  useSuiteWatch(sync ? pidOf(room) : null, 3);
  const [s, set] = useState<Snapshot | null>(null);
  const [waitingEpoch, waitForInterview] = useState<number | null>(null);
  useEffect(() => {
    document.addEventListener("pointerup", prepareChime);
    document.addEventListener("keydown", prepareChime);
    return () => {
      document.removeEventListener("pointerup", prepareChime);
      document.removeEventListener("keydown", prepareChime);
    };
  }, []);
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
    async function checkProgress() {
      const {data, error} = await db.rpc<string>("exp_interview_status", {
        p_room: room, p_epoch: epoch, p_key: null
      });
      if (!active || error) return;
      if (data === "interview") waitForInterview(epoch!);
      if (data === "completed") location.replace("/admin/?results=" + pidOf(room));
    }
    void checkProgress();
    const id = setInterval(checkProgress, 2000);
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
  const dialogue = scheduleDialogue(s?.messages ?? []);
  const [, refresh] = useState(0);
  const now = Date.now() + offset.current;
  const dayAt = s?.history?.find(e => e.action === "day")?.at;
  const meeting = s && dayAt ? meetingDialogue(dayAt, s.participantGender) : [];
  const timeline = phase === "suggested" ? dialogue : phase === "day" ? meeting : [];
  const next = timeline.find(m => m.at > now)?.at;
  const last = timeline[timeline.length - 1];
  const deadline = last ? last.at + (phase === "day" ? NOTIFY_DELAY : DAY_DELAY) : undefined;
  // Both transitions follow the shared server timeline, including after a reload.
  useEffect(() => {
    if (s?.side !== "researcher" || !deadline) return;
    let cancelled = false;
    async function advance() {
      const current = ref.current;
      if (cancelled || !current || current.epoch !== epoch || current.plan?.phase !== phase) return;
      const ok = phase === "day" ? await run("notify")
        : await run("day", { start: DEMO_START, count: current.messages.length });
      if (!ok && !cancelled) timer = window.setTimeout(advance, 2000);
    }
    let timer = window.setTimeout(advance, Math.max(0, deadline - Date.now() - offset.current));
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [deadline, epoch, phase, s?.side]);
  useEffect(() => {
    if (!next) return;
    const timer = window.setTimeout(() => refresh(n => n + 1), Math.max(0, next - Date.now() - offset.current) + 10);
    return () => clearTimeout(timer);
  }, [next, epoch]);
  if (!s?.ready)
    return <main className="app-shell">{error || "接続を待っています…"}</main>;
  if (sync && phase === "completed" && waitingEpoch === s.epoch)
    return <main className="suite-survey" role="status">
      <h1>インタビュー中</h1>
      <p>参加者ID　{pidOf(room)}　{s.participantGender === "male" ? "男性" : "女性"}</p>
      <p>参加者の回答送信を待っています。送信が完了すると、自動的に回答状況画面に移動します。</p>
      {error && <p role="alert">{error}</p>}
    </main>;
  const controls = s.side === "researcher" && (
    <ResearcherControls
      key={epoch}
      playing={phase === "suggested" && dialogue.length > 0}
      messages={s.messages}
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
  state.messages.push(...meeting.filter(m => m.at <= now && (!state.endAt || m.at < state.endAt)));
  state.messages.push(...dialogue.filter(m => m.at <= now && (!state.dayAt || m.at < state.dayAt)));
  const actions: Actions = {
    send: (body, id) => run("chat", { body, id }),
    invite: (body, id) => run("invite", { body, id }),
    track: (event) => {
      if (event === "notification_shown") {
        shown.current = s.epoch;
        playChime([room, s.epoch, s.side, state.endAt].join(":"));
      }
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
