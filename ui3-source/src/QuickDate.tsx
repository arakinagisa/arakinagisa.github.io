const harutoImg="/ui3/assets/haruto-zzjqTduZ.webp";
const nanamiImg="/ui3/assets/nanami-BkYSOIl3.webp";
import { FormEvent, ReactNode, useEffect, useRef, useState } from "react";
import {
  clock, dateLabel, dayParts, durLabel, hm, invitation, findInvitation,
  type Msg, type Proposal, type Role, type ServerState, type Side,
} from "./experiment";

export const PEOPLE: Record<Role, { name: string; label: string; img: string; hobby: string; bio: string }> = {
  male: {
    name: "たいが",
    label: "たいが（22歳・大学4年生）",
    img: harutoImg,
    hobby: "カフェ巡り、ドライブ、音楽鑑賞",
    bio: "「都内の大学4年生です！休日はドライブがてら落ち着いたカフェに行って、ゆっくり音楽を聴いて過ごすことが多いです☕️🎵 お互いのおすすめのお店を教え合ったり、楽しくお話しできたら嬉しいです。よろしくお願いします！」",
  },
  female: {
    name: "ななみ",
    label: "ななみ（22歳・大学4年生）",
    img: nanamiImg,
    hobby: "カフェ巡り、写真、音楽鑑賞",
    bio: "「はじめまして！都内の大学4年生です。休日は静かなカフェを巡ったり、旅行先で写真を撮るのが好きです📷✨ お互いに気を遣わず、話すテンポが合う方と出会えたらいいなと思っています！気軽にメッセージしてください😊」",
  },
};

// シチュエーション提示用の固定履歴（保存しない）。分 = 体験開始時刻からのずれ
const FIXED_CHAT: { role: Role; text: string; ago: number }[] = [
  { role: "male", text: "休日は何をしていることが多いですか？", ago: 9 },
  { role: "female", text: "カフェ巡りが好きで、よく行きます！", ago: 7 },
  { role: "male", text: "カフェ巡り好きなんですね！", ago: 6 },
];

export type Actions = {
  send: (body: string, id: string) => Promise<boolean>;
  invite: (body: string, id: string) => Promise<boolean>;
  track: (action: string, detail?: Record<string, string>) => void;
};

type IconName =
  | "close" | "send" | "clock" | "check" | "calendar" | "bell" | "users" | "arrow" | "repeat" | "sun" | "spark";

export function Icon({ name, size = 20, stroke = 1.8 }: { name: IconName; size?: number; stroke?: number }) {
  const paths: Record<IconName, ReactNode> = {
    close: <path d="m7 7 10 10M17 7 7 17" />,
    send: (<><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>),
    clock: (<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>),
    check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
    calendar: (<><rect x="3.5" y="5" width="17" height="15" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>),
    bell: (<><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15Z" /><path d="M10 20.5a2.2 2.2 0 0 0 4 0" /></>),
    users: (<><circle cx="9" cy="8.5" r="3.2" /><path d="M3.5 19a5.5 5.5 0 0 1 11 0" /><path d="M15.5 5.6a3.2 3.2 0 0 1 0 5.8M17.5 14.2A5.5 5.5 0 0 1 20.5 19" /></>),
    arrow: <path d="M5 12h13M13 7l5 5-5 5" />,
    repeat: (<><path d="M4 11a7 7 0 0 1 12-4.9L18 8" /><path d="M18 3.5V8h-4.5" /><path d="M20 13a7 7 0 0 1-12 4.9L6 16" /><path d="M6 20.5V16h4.5" /></>),
    sun: (<><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" /></>),
    spark: <path d="M12 3.5 13.7 9 19 10.5 13.7 12 12 17.5 10.3 12 5 10.5 10.3 9Z" />,
  };
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

function Avatar({ role, size }: { role: Role; size?: "small" | "tiny" }) {
  const p = PEOPLE[role];
  return (
    <div className={`avatar ${size === "small" ? "avatar-small" : size === "tiny" ? "avatar-tiny" : ""}`} aria-label={`${p.name}のプロフィール画像`}>
      <img src={p.img} alt="" />
    </div>
  );
}

/** 要素が実際に画面内に表示されたら1回だけ onShown を呼ぶ */
function useShown<T extends HTMLElement>(active: boolean, onShown: () => void) {
  const ref = useRef<T>(null);
  const cb = useRef(onShown);
  cb.current = onShown;
  useEffect(() => {
    const el = ref.current;
    if (!active || !el) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting && e.intersectionRatio > 0.4)) {
        io.disconnect();
        cb.current();
      }
    }, { threshold: [0.4, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, [active]);
  return ref;
}

function SuggestCard({ invite }: Pick<Actions, "invite">) {
  const [hours, choose] = useState<number>();
  const [sending, setSending] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (hours) ref.current?.scrollIntoView({ block: "nearest" });
  }, [hours]);
  async function submit() {
    if (!hours || sending) return;
    setSending(true);
    try { await invite(invitation(hours), crypto.randomUUID()); }
    finally { setSending(false); }
  }
  return (
    <div className="qd-suggest cafe" ref={ref}>
      <div className="qd-brand">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM17 9h2a3 3 0 0 1 0 6h-2M6 2v2m4-2v2m4-2v2"/>
        </svg>Quick初デート
      </div>
      <h3 className="qd-suggest-title">今度、短時間のカフェデートに誘ってみませんか？</h3>
      <div className="cafe-options" role="radiogroup" aria-label="滞在時間">
        {[1, 2].map(h => <label key={h}><input type="radio" name="hours" checked={hours === h}
          disabled={sending} onChange={() => choose(h)} />{h}時間</label>)}
      </div>
      {hours && <div className="cafe-preview" aria-live="polite"><small>送信するメッセージ</small>{invitation(hours)}</div>}
      <button className="qd-primary" disabled={!hours || sending} onClick={submit}>
        {sending ? "送信中…" : "このメッセージを送信する"}
      </button>
    </div>
  );
}

function ConfirmedCard({ p, myRole, partnerRole }: { p: Proposal; myRole: Role; partnerRole: Role }) {
  const end = hm(p.start + p.duration);
  return (
    <div className="qd-confirm" role="status">
      <div className="qd-confirm-head">
        <div className="qd-pair">
          <Avatar role={myRole} size="small" />
          <Avatar role={partnerRole} size="small" />
          <i><Icon name="check" size={11} stroke={3} /></i>
        </div>
        <div className="qd-confirm-title">デートの予定が決まりました</div>
        <div className="qd-confirm-sub">{PEOPLE[myRole].name}さん・{PEOPLE[partnerRole].name}さんが同意済み</div>
      </div>

      <div className="qd-confirm-date">カフェ・{dateLabel(p.date)}</div>

      <div className="qd-tl">
        <div className="qd-tl-pt">
          <span className="qd-tl-time">{hm(p.start)}</span>
          <span className="qd-tl-cap">開始</span>
        </div>
        <div className="qd-tl-track">
          <span className="qd-tl-start" />
          <span className="qd-tl-bar"><em>{durLabel(p.duration)}</em></span>
          <span className="qd-tl-end"><Icon name="bell" size={14} stroke={2} /></span>
        </div>
        <div className="qd-tl-pt end">
          <span className="qd-tl-time">{end}</span>
          <span className="qd-tl-cap">終了</span>
        </div>
      </div>

      <div className="qd-notice-row">
        <span className="qd-notice-icon"><Icon name="bell" size={16} stroke={2} /></span>
        <p><b>{end}</b>になると、お二人に同時に通知が届きます。</p>
      </div>
    </div>
  );
}

/* ───────── STEP6: デート当日（チャット内の区切り） ───────── */
function DayDivider({ p, partnerRole }: { p: Proposal; partnerRole: Role }) {
  return (
    <div className="qd-day">
      <div className="system-message qd-day-label"><span>{dateLabel(p.date)}</span></div>
      <div className="qd-day-card">
        <span className="qd-day-icon"><Icon name="sun" size={18} /></span>
        <div>
          <div className="qd-day-title">今日は{PEOPLE[partnerRole].name}さんとのデートの日です</div>
          <div className="qd-day-meta">
            {hm(p.start)}〜{hm(p.start + p.duration)}（{durLabel(p.duration)}）<span>·</span><Icon name="bell" size={12} />{hm(p.start + p.duration)}に通知
          </div>
        </div>
      </div>
    </div>
  );
}

function DayScene({ p, partnerRole, onDone }: { p: Proposal; partnerRole: Role; onDone: () => void }) {
  const [out, setOut] = useState(false);
  useEffect(() => {
    const a = window.setTimeout(() => setOut(true), 2600);
    const b = window.setTimeout(onDone, 3100);
    return () => { window.clearTimeout(a); window.clearTimeout(b); };
  }, []);
  const d = dayParts(p.date);
  return (
    <div className={`qd-scene ${out ? "out" : ""}`} onClick={() => { setOut(true); window.setTimeout(onDone, 400); }}>
      <div className="qd-scene-inner">
        <div className="qd-scene-eyebrow"><Icon name="sun" size={15} />デート当日</div>
        <div className="qd-scene-date"><span>{d.month}</span>月<span>{d.day}</span>日<small>（{d.wd}）</small></div>
        <div className="qd-scene-who">
          <Avatar role={partnerRole} size="small" />
          <div>
            <div className="qd-scene-name">{PEOPLE[partnerRole].name}さんとのQuick初デート</div>
            <div className="qd-scene-time">{hm(p.start)}〜{hm(p.start + p.duration)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────── STEP7: 終了時刻の通知 ───────── */
const NOTICE_TITLE = "時間になりました！";
const NOTICE_BODY = "この後の予定は、お二人で決めましょう。";

function EndScene({time, onReturn}: {time: string; onReturn: () => void}) {
  return (
    <section className="phone" aria-labelledby="end-title">
      <div className="qd-scene qd-end">
        <div className="qd-scene-inner">
          <div className="qd-scene-eyebrow"><Icon name="bell" size={16} />Quick初デート</div>
          <div className="qd-end-time">{time}</div>
          <h2 id="end-title">{NOTICE_TITLE}</h2>
          <p>{NOTICE_BODY}</p>
          <button autoFocus className="qd-primary" onClick={onReturn}>チャットに戻る</button>
        </div>
      </div>
    </section>
  );
}

function NoticeItem({ time, refEl }: { time: string; refEl: React.Ref<HTMLDivElement> }) {
  return (
    <div className="qd-notice" ref={refEl}>
      <span className="qd-notice-app"><Icon name="bell" size={16} stroke={2} /></span>
      <div>
        <div className="qd-notice-meta">Quick初デート · {time}</div>
        <div className="qd-notice-title">{NOTICE_TITLE}</div>
        <div className="qd-notice-body">{NOTICE_BODY}</div>
      </div>
    </div>
  );
}

/* ───────── チャット画面 ───────── */
type Item =
  | { k: "fixed"; i: number; at: number }
  | { k: "suggest"; at: number }
  | { k: "msg"; m: Msg & { pending?: boolean }; at: number }
  | { k: "confirm"; at: number }
  | { k: "day"; at: number }
  | { k: "notice"; at: number };

export function ChatScreen({ state, me, nowMs, actions, notes, onEndByParticipant, exitNote }: {
  state: ServerState; me: Side; nowMs: () => number; actions: Actions;
  notes?: ReactNode; onEndByParticipant?: () => void; exitNote?: ReactNode;
}) {
  const myRole: Role = me === "participant" ? state.participantGender : state.participantGender === "male" ? "female" : "male";
  const partnerRole: Role = myRole === "male" ? "female" : "male";
  const partner = PEOPLE[partnerRole];
  const active = state.status === "not_started" || state.status === "in_progress";
  const ready = state.ready;

  const [revealed, setRevealed] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState<(Msg & { pending: true })[]>([]);
  const [scene, setScene] = useState(false);
  const [endVisible, setEndVisible] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const noticeRef = useRef<HTMLDivElement>(null);
  const sent = useRef(new Set<string>());
  const once = (key: string, fn: () => void) => {
    const k = `${state.epoch}:${key}`;
    if (sent.current.has(k)) return;
    sent.current.add(k);
    fn();
  };

  // ルーム初期化（epoch 変更）で一時状態を戻す
  useEffect(() => {
    setRevealed(false);
    setShowProfile(false);
    setPending([]);
    setScene(false);
    setEndVisible(false);
  }, [state.epoch]);

  // 固定チャットのあと、少し間をおいてシステムの提案を表示
  useEffect(() => {
    if (!ready || revealed) return;
    const t = window.setTimeout(() => setRevealed(true), state.proposals.length || state.messages.length ? 0 : 1400);
    return () => window.clearTimeout(t);
  }, [ready, revealed, state.epoch]);

  const confirmedP = state.proposals.find((p) => p.id === state.confirmedId) ?? null;

  // 当日・終了時刻への切り替えは、このページを開いている間に起きたとき（または直後に開いたとき）だけ演出する
  const prevDay = useRef<number | null | undefined>(undefined);
  useEffect(() => {
    const d = state.dayAt;
    const fresh = prevDay.current === undefined ? !!d && nowMs() - d < 15000 : !!d && prevDay.current !== d;
    prevDay.current = d ?? null;
    if (fresh && confirmedP && !state.endAt) {
      setScene(true);
      once("day_shown", () => actions.track("day_shown"));
    } else if (d && confirmedP) once("day_shown", () => actions.track("day_shown", { replay: "no_animation" }));
  }, [state.dayAt, !!confirmedP]);
  const prevEnd = useRef<number | null | undefined>(undefined);
  useEffect(() => {
    const d = state.endAt;
    const fresh = prevEnd.current === undefined ? !!d && nowMs() - d < 60000 : !!d && prevEnd.current !== d;
    prevEnd.current = d ?? null;
    if (fresh) {setScene(false); setShowProfile(false); setEndVisible(true);}
  }, [state.endAt]);
  useEffect(() => {
    if (endVisible) once("notification_shown", () => actions.track("notification_shown", { display: "fullscreen" }));
  }, [endVisible]);

  // メッセージの時刻表示（当日以降は、合意した予定の時刻を基準に進める）
  const timeOf = (at: number) => {
    const p = confirmedP;
    if (p && state.endAt && at >= state.endAt) return hm(p.start + p.duration + Math.floor((at - state.endAt) / 60000));
    if (p && state.dayAt && at >= state.dayAt) return hm(Math.min(p.start + Math.floor((at - state.dayAt) / 60000), p.start + p.duration - 1));
    return clock(at);
  };

  const base = state.startedAt ?? nowMs();
  const items: Item[] = [];
  if (ready) {
    FIXED_CHAT.forEach((_, i) => items.push({ k: "fixed", i, at: -3 + i }));
    if (active && revealed && !state.proposals.length && !findInvitation(state.messages)) items.push({ k: "suggest", at: 0 });
    const ids = new Set(state.messages.map((m) => m.id));
    for (const m of [...state.messages, ...pending.filter((m) => !ids.has(m.id))]) items.push({ k: "msg", m, at: m.at });
    if (state.confirmedAt && confirmedP) items.push({ k: "confirm", at: state.confirmedAt });
    if (state.dayAt && confirmedP) items.push({ k: "day", at: state.dayAt });
    if (state.endAt && confirmedP) items.push({ k: "notice", at: state.endAt });
    items.sort((a, b) => a.at - b.at);
  }

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [items.length, state.messages.length, revealed, state.proposals.map((p) => `${p.pAgreedAt}${p.rAgreedAt}`).join()]);

  const chatRef = useShown<HTMLDivElement>(ready && active, () => once("chat_shown", () => actions.track("chat_shown")));
  const noticeShownRef = useShown<HTMLDivElement>(!!state.endAt && !!confirmedP, () =>
    once("notice_viewed", () => actions.track("notification_shown", { display: "chat" })));

  async function send(e?: FormEvent) {
    e?.preventDefault();
    const body = draft.trim();
    if (!body || !active || !revealed) return;
    const id = crypto.randomUUID();
    const m = { id, side: me, body, at: nowMs(), pending: true as const };
    setPending((xs) => [...xs, m]);
    setDraft("");
    const ok = await actions.send(body, id);
    setPending((xs) => xs.filter((x) => x.id !== id));
    if (!ok) setDraft((d) => d || body);
  }

  const finished = state.status === "completed";
  if (endVisible && confirmedP && active) {
    return <EndScene time={hm(confirmedP.start + confirmedP.duration)} onReturn={() => {
      setEndVisible(false);
      requestAnimationFrame(() => {
        noticeRef.current?.scrollIntoView({block: "center"});
        listRef.current?.parentElement?.querySelector("textarea")?.focus({preventScroll:true});
      });
    }} />;
  }
  const endedEarly = ready && !active && !finished;

  return (
    <section className="phone" aria-label="チャット画面">
      <header className={`chat-header ${onEndByParticipant ? "with-action" : ""}`}>
        <button className="profile profile-button" disabled={!ready} onClick={() => { setShowProfile(true); actions.track("profile_opened"); }} aria-label={`${partner.name}のプロフィールを見る`}>
          {ready && (
            <>
              <div className="avatar-wrap">
                <Avatar role={partnerRole} size="small" />
                <span className="online-dot" />
              </div>
              <div><div className="profile-name">{partner.name}</div></div>
            </>
          )}
        </button>
        {onEndByParticipant && ready && active && <button className="end-link" onClick={onEndByParticipant}>体験を中断</button>}
      </header>

      <div className="message-list" ref={listRef}>
        {notes}
        {!ready && (
          <div className="standby">
            <div className="standby-title">まもなく開始します</div>
            <p>準備が整うまで、この画面のままお待ちください。</p>
          </div>
        )}
        {ready && <div className="day-label" ref={chatRef}>今日</div>}
        {items.map((it) => {
          switch (it.k) {
            case "fixed": {
              const f = FIXED_CHAT[it.i];
              const mine = f.role === myRole;
              return (
                <div className={`message-row ${mine ? "mine" : ""}`} key={`f${it.i}`}>
                  {!mine && <Avatar role={partnerRole} size="small" />}
                  <div>
                    <div className="bubble">{f.text}</div>
                    <div className="message-time">{clock(base - f.ago * 60000)}</div>
                  </div>
                </div>
              );
            }
            case "suggest":
              return <SuggestCard key={state.epoch} invite={actions.invite} />;
            case "msg": {
              const mine = it.m.side === me;
              return (
                <div className={`message-row ${mine ? "mine" : ""} ${it.m.pending ? "pending" : ""}`} key={it.m.id}>
                  {!mine && <Avatar role={partnerRole} size="small" />}
                  <div>
                    <div className="bubble">{it.m.body}</div>
                    <div className="message-time">{it.m.pending ? "送信中" : timeOf(it.m.at)}</div>
                  </div>
                </div>
              );
            }
            case "confirm":
              return confirmedP && <ConfirmedCard key="confirm" p={confirmedP} myRole={myRole} partnerRole={partnerRole} />;
            case "day":
              return confirmedP && <DayDivider key="day" p={confirmedP} partnerRole={partnerRole} />;
            case "notice":
              return confirmedP && (
                <NoticeItem key="notice" time={hm(confirmedP.start + confirmedP.duration)}
                  refEl={(el) => { noticeRef.current = el; (noticeShownRef as React.MutableRefObject<HTMLDivElement | null>).current = el; }} />
              );
          }
        })}
        {endedEarly && <div className="system-message"><span>体験は終了しました。実験者の指示に従ってください。</span></div>}
      </div>

      <form className="composer" onSubmit={send}>
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            // IME 変換確定の Enter では送信しない
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
              e.preventDefault();
              void send();
            }
          }}
          rows={1}
          disabled={!ready || !active || !revealed}
          placeholder="メッセージを書く"
          aria-label="メッセージ"
        />
        <button className="send-button" type="submit" disabled={!draft.trim() || !active || !revealed} aria-label="送信">
          <Icon name="send" size={19} />
        </button>
      </form>

      {scene && confirmedP && <DayScene p={confirmedP} partnerRole={partnerRole} onDone={() => setScene(false)} />}

      {showProfile && (
        <div className="modal-layer profile-layer" onClick={() => { setShowProfile(false); actions.track("profile_closed"); }}>
          <div className="invite-card profile-card" role="dialog" aria-modal="true" aria-label={`${partner.name}のプロフィール`} onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => { setShowProfile(false); actions.track("profile_closed"); }} aria-label="閉じる"><Icon name="close" size={20} /></button>
            <Avatar role={partnerRole} />
            <dl>
              <dt>名前</dt><dd>{partner.label}</dd>
              <dt>趣味</dt><dd>{partner.hobby}</dd>
              <dt>自己紹介文</dt><dd>{partner.bio}</dd>
            </dl>
          </div>
        </div>
      )}

      {finished && (
        <div className="qd-finish">
          <div className="qd-finish-card">
            <span className="qd-finish-icon"><Icon name="check" size={26} stroke={2.2} /></span>
            <h2>体験は以上で終了です</h2>
            <p>ご協力ありがとうございました。<br />続いて、質問票へのご回答をお願いします。</p>
            {exitNote}
          </div>
        </div>
      )}
    </section>
  );
}
