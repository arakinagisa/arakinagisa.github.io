export type Side = "participant" | "researcher";
export type Role = "female" | "male";
export type Duration = 60 | 120;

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
export function findInvitation(messages: Pick<Msg, "body" | "side">[]) {
  const index = messages.findIndex(m => m.body === invitation(1) || m.body === invitation(2));
  if (index < 0) return null;
  const first = messages[index];
  return {
    hours: first.body === invitation(1) ? 1 : 2,
    replied: messages.slice(index + 1).some(m => m.side !== first.side),
  };
}

// 実験用の架空の日時（日本時間）。滞在時間は送信した誘い文から取得。
export const DEMO_START = "2026-12-20T13:00";
