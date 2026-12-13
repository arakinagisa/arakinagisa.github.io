import type { Side, Role, Proposal, ServerState, Duration } from "./experiment";
type Plan = {
  version: number;
  phase: string;
  seen?: boolean;
  proposal: number;
  start: string;
  hours: number;
};
export type Snapshot = {
  epoch: number;
  side: Side;
  now: number;
  participantGender: Role;
  ready: boolean;
  legacy?: boolean;
  status: string;
  plan?: Plan;
  messages: { id: string; side: Side; sentAt: number; body: string }[];
  history: { action: string; at: number; side: Side; plan: Plan }[];
};
export function adapt(s: Snapshot): ServerState {
  const proposals: Proposal[] = [];
  let current: Proposal | undefined;
  for (const { action, side, at, plan } of s.history) {
    if (action === "propose" || action === "confirm" || (action === "day" && !current && plan?.start)) {
      if (current) current.supersededAt = at;
      const [date, time] = plan.start.split("T");
      const [h, m] = time.split(":").map(Number);
      current = {
        id: plan.proposal,
        rev: proposals.length + 1,
        by: side,
        date,
        start: h * 60 + m,
        duration: (plan.hours * 60) as Duration,
        at,
        pAgreedAt: null,
        rAgreedAt: null,
        supersededAt: null,
      };
      proposals.push(current);
    } else if (action === "agree" && current && current.id === plan.proposal) {
      if (side === "participant") current.pAgreedAt = at;
      else current.rAgreedAt = at;
    }
  }
  const when = (action: string) =>
    s.history.find((e) => e.action === action)?.at ?? null;
  const confirmed = s.history.find(
    (e) => (e.action === "agree" || e.action === "confirm") && e.plan.phase === "confirmed",
  );
  return {
    epoch: s.epoch,
    now: s.now,
    ready: s.ready,
    side: s.side,
    participantGender: s.participantGender,
    status: s.status,
    messages: s.messages.map((m) => ({
      ...m,
      id: m.id.split(":").pop()!,
      at: m.sentAt,
    })),
    proposals,
    startedAt: when("suggested"),
    confirmedAt: confirmed?.at ?? null,
    confirmedId: confirmed?.plan.proposal ?? (when("day") ? current?.id : null) ?? null,
    dayAt: when("day"),
    endAt: when("notify"),
    endedAt: when("finish") ?? when("interrupt"),
  };
}
