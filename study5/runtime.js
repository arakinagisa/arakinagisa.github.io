export * from "/ui3/assets/index-CGcTZU8Z.js?v=bridge4";
import { protect } from "./wire.js";
import { api, client, session, reload, staff } from "./client.js";
export function Survey() {
  return null;
}
export const useSuiteWatch = () => {};
const actions = {
  exp_get_state: "read",
  exp_consent: "consent",
  exp_send: "send",
  exp_start_on_input: "typing",
  exp_end: "finish",
  exp_ui2_open: "read",
  exp_ui2_v2_send: "send",
  exp_ui2_v2_set_intent: "intent",
  exp_ui2_v2_end: "finish",
};
function adapt(r) {
  const { state: s, now, gender, role, side, ui, channel } = r;
  const messages = s.messages || [];
  if (ui === 1)
    return {
      epoch: 1,
      server_now: now,
      channel_key: channel,
      participant_gender: gender,
      messages,
      list_opened_at: s.opened,
      proposals: {},
      consent_participant: !!s.participant,
      consent_researcher: !!s.researcher,
      phase: s.start
        ? "live"
        : s.participant && s.researcher
          ? "ready"
          : s.participant || s.researcher
            ? "waiting"
            : "initial",
      ends_at: s.start ? s.start + 300000 : null,
    };
  if (ui === 2)
    return {
      epoch: 1,
      rev: (s.rev || 0) + messages.length,
      started: true,
      active: true,
      ended: false,
      unlocked: !!(s.male && s.female),
      my_on: !!s[role],
      my_role: role,
      unlock_seq: s.unlock_seq || 0,
      relock_seq: s.relock_seq || 0,
      timeline: [
        ...(s.intro || []).map(({ sp, body }, i) => ({
          k: "h" + i, role: sp, t: sp === "day" ? "day" : "chat", body,
        })),
        ...messages.map((m) => ({ ...m, k: m.id, t: "chat" })),
      ],
    };
  const plan = s.plan || { phase: "suggested", version: 0 };
  const history = [{ action: "suggested", at: s.opened, side, plan }];
  if (s.day)
    history.push({
      action: "day",
      side: "researcher",
      at: s.day,
      plan: { ...plan, phase: "day" },
    });
  if (s.notify)
    history.push({ action: "notify", side: "researcher", at: s.notify, plan });
  return {
    epoch: 1,
    side,
    participantGender: gender,
    ready: true,
    status: "in_progress",
    now,
    plan,
    messages,
    history,
  };
}
export async function interrupt() {
  if (staff) return alert("中断は参加者側、または管理画面から行ってください。");
  if (!confirm("体験を中断しますか？ 今回の質問票には進みません。送信済みの回答は残ります。")) return;
  try { await api("interrupt"); reload(); }
  catch { alert("中断を確認できません。研究者にお知らせください。"); }
}
export const db = {
  auth: client.auth,
  channel: (_, config) => {
    const channel = client.channel("study5:" + session.channel, config);
    return session.ui === 1 ? protect(channel, session.wire) : channel;
  },
  removeChannel: (c) => client.removeChannel(c),
  async rpc(name, p) {
    if (name === "exp_log_event" || name === "exp_ui2_v2_events")
      return { data: null, error: null };
    let op = actions[name],
      data = {};
    if (name === "quick_date") {
      op = p.p_action === "chat" ? "send" : p.p_action;
      data = p.p_data || {};
    } else if (op === "send")
      data = { id: p.p_id || p.p_request_id, body: p.p_body };
    else if (op === "intent") data = { on: p.p_on };
    if (!op) return { error: { message: "unsupported" } };
    try {
      const r = await api(op, data);
      if (r.stage !== "chat" || r.channel !== session.channel) {
        reload();
        return new Promise(() => {});
      }
      const state = adapt(r);
      if (r.ui === 2 && op === "intent") return { data: { state } };
      if (r.ui === 2 && op === "send")
        return { data: { result: r.result, action_id: p.p_request_id } };
      return { data: state };
    } catch {
      return { error: { message: "retry" } };
    }
  },
};
