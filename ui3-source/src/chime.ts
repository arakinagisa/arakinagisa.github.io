// Unlock Web Audio from a user gesture on each side of the date.
let context: AudioContext | undefined;
export function prepareChime() {
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") void context.resume().catch(() => {});
  } catch { /* Visual notification remains available. */ }
}

let played = "";
export function playChime(id: string) {
  if (played === id) return;
  played = id;
  try {
    if (sessionStorage.getItem("quick-chime") === id) return;
    sessionStorage.setItem("quick-chime", id);
  } catch { /* In-memory guard still applies. */ }
  try {
    const audio = context;
    if (!audio || audio.state !== "running") return;
    const now = audio.currentTime;
    for (const [hz, delay, level] of [[659.25, 0, .09], [987.77, .11, .065]]) {
      const tone = audio.createOscillator();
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
  } catch { /* An unavailable audio device must not interrupt the experiment. */ }
}
