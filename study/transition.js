// The published UI①/② bundles each supply their own React instance.
export function useChatSurvey(React, side, state, open) {
  const epoch = side === 'participant' && state?.ended_at != null ? state.epoch : null;
  React.useEffect(() => {
    if (epoch == null) return;
    const timer = setTimeout(() => open(epoch), 1500);
    return () => clearTimeout(timer);
  }, [epoch, open]);
}

export function deliveredInvite(state) {
  if (!state?.active || state.ended || !state.unlocked) return null;
  // Only a persisted invitation counts. The sample chat, draft, blocked
  // request and unlocking the two switches cannot finish the experience.
  return state.timeline.find(item => item.t === 'chat' && item.at != null &&
    item.role === 'male' && (item.inv || item.body === '今度良かったらカフェに行きませんか？')) ?? null;
}

export function useInviteSurvey(React, side, snapshot, visible, finish) {
  const invite = side === 'participant' && visible && deliveredInvite(snapshot.current);
  const epoch = invite ? snapshot.current.epoch : null;
  const key = invite ? invite.k : null;
  React.useEffect(() => {
    if (epoch == null) return;
    const timer = setTimeout(() => {
      const state = snapshot.current;
      const current = deliveredInvite(state);
      if (!document.hidden && state?.epoch === epoch && current && current.k === key)
        finish();
    }, 5000);
    return () => clearTimeout(timer);
    // Polling returns fresh objects. Only restart for a different invitation
    // or when the participant returns from a hidden tab or a dialog.
  }, [epoch, key]);
}
