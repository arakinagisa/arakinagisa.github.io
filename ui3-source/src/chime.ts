// Run synchronously in the gesture handler, before any network request.
let context: AudioContext | undefined;
export function prepareChime() {
  if (document.hidden) return;
  try {
    if (!context || context.state === "closed") context = new AudioContext();
    // Safari can also report "interrupted" after switching apps or audio routes.
    if (context.state !== "running") void context.resume().catch(() => {});
    return context;
  } catch { /* The visual notification works without Web Audio. */ }
}

let played = "";
function tryChime(id: string): boolean {
  if (played === id) return true;
  try {
    if (sessionStorage.getItem("quick-chime") === id) return true;
  } catch { /* Storage may be unavailable. */ }

  const audio = prepareChime();
  if (!audio || audio.state !== "running") return false;
  const tones: OscillatorNode[] = [];
  try {
    const now = audio.currentTime;
    for (const [hz, delay, level] of [[659.25, 0, .09], [987.77, .11, .065]]) {
      const tone = audio.createOscillator();
      tones.push(tone);
      const envelope = audio.createGain();
      const at = now + delay;
      tone.frequency.value = hz;
      envelope.gain.setValueAtTime(0, at);
      envelope.gain.linearRampToValueAtTime(level, at + .018);
      envelope.gain.exponentialRampToValueAtTime(.0001, at + .68);
      tone.connect(envelope).connect(audio.destination);
      tone.start(at);
      tone.stop(at + .7);
    }
  } catch {
    // Silence a partially scheduled chime before retrying.
    for (const tone of tones) tone.disconnect();
    return false;
  }
  played = id;
  try {
    sessionStorage.setItem("quick-chime", id);
  } catch { /* The in-memory guard still applies. */ }
  return true;
}

// The full-screen notice owns the retry window. A pending resume() must
// neither block a new attempt nor play a late chime after the notice closes.
export function playChime(id: string) {
  if (tryChime(id)) return;
  const timer = window.setInterval(() => {
    if (tryChime(id)) window.clearInterval(timer);
  }, 200);
  return () => window.clearInterval(timer);
}
