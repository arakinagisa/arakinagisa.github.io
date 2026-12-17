export type Side = "participant" | "researcher";
export type Role = "female" | "male";
export type Duration = 60 | 120;

// Display only. Keep UI②'s conversation out of the live messages and date progression.
export const initialChat: readonly { sp: Role | "day"; body: string }[] = [
  { sp: "day", body: "1日目" },
  { sp: "male", body: "休日はどんなことをして過ごすことが多いですか？" },
  { sp: "female", body: "映画を見たり、カフェに行ったりすることが多いです！" },
  { sp: "male", body: "僕も映画よく見ます！最近何か見ましたか？" },
  { sp: "female", body: "最近は「ラストマイル」を見ました！結構面白かったです。" },
  { sp: "male", body: "それ気になってました！どんなジャンルの映画が好きなんですか？" },
  { sp: "female", body: "ヒューマンドラマとかミステリーが好きです。" },
  { sp: "male", body: "僕もそのあたりよく見ます。おすすめがあったら教えてください！" },
  { sp: "female", body: "ぜひ！私もおすすめ知りたいです！" },
  { sp: "day", body: "2日目" },
];

export type Msg = { id: string; side: Side; body: string; at: number };
export type Proposal = {
  id: number;
  rev: number;
  by: Side;
  date: string; // YYYY-MM-DD
  start: number; // 0:00 からの分
  duration: Duration;
  at: number;
  pAgreedAt: number | null;
  rAgreedAt: number | null;
  supersededAt: number | null;
};

export type ResearcherSession = Record<string, string | number | boolean | null>;
export type ServerState = {
  epoch: number;
  now: number;
  side: Side;
  participantGender: Role;
  ready: boolean;
  status: string | null;
  startedAt: number | null;
  messages: Msg[];
  proposals: Proposal[];
  confirmedAt: number | null;
  confirmedId: number | null;
  dayAt: number | null;
  endAt: number | null;
  endedAt: number | null;
};

export const ROOMS = Array.from({ length: 10 }, (_, i) => `ui3-p${String(i + 1).padStart(2, "0")}`);
export const pidOf = (room: string) => room.replace("ui3-", "").toUpperCase();

// 開始時刻の候補（30分単位）
export const START_MIN = 10 * 60;
export const START_MAX = 21 * 60;
export const START_TIMES = Array.from({ length: (START_MAX - START_MIN) / 30 + 1 }, (_, i) => START_MIN + i * 30);
export const TIME_GROUPS: { label: string; times: number[] }[] = [
  { label: "昼", times: START_TIMES.filter((t) => t < 14 * 60) },
  { label: "午後", times: START_TIMES.filter((t) => t >= 14 * 60 && t < 18 * 60) },
  { label: "夜", times: START_TIMES.filter((t) => t >= 18 * 60) },
];

const WD = ["日", "月", "火", "水", "木", "金", "土"];
const pad = (n: number) => String(n).padStart(2, "0");
export const hm = (min: number) => `${Math.floor(min / 60) % 24}:${pad(min % 60)}`;
export const durLabel = (d: number) => `${d / 60}時間`;
const parse = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const toIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const weekday = (iso: string) => parse(iso).getDay();
export const dateLabel = (iso: string) => {
  const d = parse(iso);
  return `${d.getMonth() + 1}月${d.getDate()}日（${WD[d.getDay()]}）`;
};
export const dayParts = (iso: string) => {
  const d = parse(iso);
  return { month: d.getMonth() + 1, day: d.getDate(), wd: WD[d.getDay()], dow: d.getDay() };
};
/** 明日から2週間分の候補日 */
// 例: ['2027-01-10'] で実験日を固定。空なら日本時間の明日から候補を作る。
export const FIXED_DATES: string[] = [];
export const DATE_COUNT = 14;
export function upcomingDates(base = parse(new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Tokyo'})), days = DATE_COUNT) {
  if(FIXED_DATES.length) return FIXED_DATES;
  return Array.from({ length: days }, (_, i) => toIso(new Date(base.getFullYear(), base.getMonth(), base.getDate() + 1 + i)));
}
export const clock = (ms: number) => {
  const d = new Date(ms);
  return `${d.getHours()}:${pad(d.getMinutes())}`;
};

/** 現在有効な（置き換えられていない）提案 */
export const activeProposal = (ps: Proposal[]) => ps.find((p) => p.supersededAt === null) ?? null;

export const invitation = (hours: number) => `今度、カフェで${hours}時間だけでもお話ししませんか？`;
const invitationIndex = (messages: Pick<Msg, "body">[]) =>
  messages.findIndex(m => m.body === invitation(1) || m.body === invitation(2));

export function findInvitation(messages: Pick<Msg, "body" | "side">[]) {
  const index = invitationIndex(messages);
  if (index < 0) return null;
  const first = messages[index];
  return {
    hours: first.body === invitation(1) ? 1 : 2,
    replied: messages.slice(index + 1).some(m => m.side !== first.side),
  };
}

// どちらの画面でも、女性役が相手の誘いにまだ返信していないときだけ用意する。
export function pendingReplyId(messages: Msg[], me: Side, role: Role) {
  if (role !== "female") return null;
  const index = invitationIndex(messages);
  if (index < 0 || messages[index].side === me) return null;
  return messages.slice(index + 1).some(m => m.side === me) ? null : messages[index].id;
}

// 実験用の架空の日時（日本時間）。滞在時間は送信した誘い文から取得。
export const DEMO_START = "2026-12-20T13:00";

// 表示用の文面。表示時刻は研究者のクリックによるイベントから取得する。
export function scheduleDialogue(messages: Pick<Msg, "body" | "side">[]): Omit<Msg,"at">[] {
  const index = invitationIndex(messages);
  if (index < 0) return [];
  const sender = messages[index].side;
  const reply = messages.slice(index + 1).find(m => m.side !== sender &&
    /^(?:はい[、,！!\s]*)?(?:いい|良い)ですよ[!！。\s]*$/u.test(m.body.trim()));
  if (!reply) return [];
  const [date, time] = DEMO_START.split("T");
  const [h, min] = time.split(":").map(Number);
  const end = hm(h * 60 + min + (messages[index].body === invitation(1) ? 60 : 120));
  return [
    `では、${dateLabel(date)}の${time}からはどうですか？`,
    `大丈夫です。${end}までですね。`,
    "はい。当日はよろしくお願いします！",
    "こちらこそ、よろしくお願いします。"
  ].map((body, i) => ({
    id: "schedule-" + i,
    side: i % 2 ? reply.side : sender,
    body,
  }));
}

export function meetingDialogue(participantGender: Role): Omit<Msg,"at">[] {
  const male: Side = participantGender === "male" ? "participant" : "researcher";
  const female: Side = male === "participant" ? "researcher" : "participant";
  return ([
    {side: male, body: "到着しました！今日はどんな服装ですか？"},
    {side: female, body: "白いコートを着ています。お店の入口にいます！"},
    {side: male, body: "見つけました！"},
  ] satisfies Pick<Msg, "side" | "body">[]).map(({body, side}, i) => ({
    id: "meeting-" + i, body, side,
  }));
}

type Cue = { action: "day" | "step" | "notify"; label: string };
type DialogueEvent = { action: string; at: number; plan: {phase: string} };

export function scriptedChat(messages: Pick<Msg,"body"|"side">[], gender: Role,
  history: DialogueEvent[], phase?: string) {
  const schedule = scheduleDialogue(messages);
  const meeting = meetingDialogue(gender);
  const day = history.find(e => e.action === "day");
  const steps = (stage: string) => history.filter(e => e.action === "step" && e.plan.phase === stage).map(e => e.at);
  const before = steps("suggested");
  const after = day ? [day.at, ...steps("day")] : [];
  const lines = [
    ...schedule.slice(0, before.length).map((m,i) => ({...m, at:before[i]})),
    ...meeting.slice(0, after.length).map((m,i) => ({...m, at:after[i]})),
  ];
  let next: Cue | undefined;
  if (phase === "suggested" && schedule.length) {
    next = before.length < schedule.length
      ? {action:"step", label:`日程調整（${before.length + 1}/${schedule.length}）`}
      : {action:"day", label:"デート当日へ（待ち合わせ 1/3）"};
  } else if (phase === "day" && day) {
    next = after.length < meeting.length
      ? {action:"step", label:`待ち合わせ（${after.length + 1}/${meeting.length}）`}
      : {action:"notify", label:"終了通知を表示"};
  }
  return { lines, next };
}
