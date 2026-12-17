import { useEffect, useRef } from "react";

// Mounted only in the researcher's chat while a scripted step is available.
export function ClickAdvance({ label, busy, advance }: {
  label: string;
  busy: boolean;
  advance: () => void;
}) {
  const last = useRef(-Infinity);
  function proceed() {
    const now = performance.now();
    if (busy || now - last.current < 350 ||
      document.querySelector(".rp-panel, .profile-layer, dialog[open], .qd-end")) return;
    last.current = now;
    advance();
  }
  const down = useRef({x:0,y:0});
  useEffect(() => {
    function start(e: PointerEvent) {
      down.current = {x:e.clientX,y:e.clientY};
    }
    function click(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey ||
          !(e.target instanceof Element) ||
          e.target.closest("button, a, form, input, textarea, select, label, dialog, [role=dialog], .rp-panel, .modal-layer") ||
          Math.hypot(e.clientX-down.current.x,e.clientY-down.current.y)>8) return;
      proceed();
    }
    document.addEventListener("pointerdown", start);
    document.addEventListener("click", click);
    return () => {
      document.removeEventListener("pointerdown", start);
      document.removeEventListener("click", click);
    };
  });
  return (
    <button type="button" className="qd-next" disabled={busy} onClick={proceed}>
      <span>画面をクリックして進む</span>
      <strong aria-live="polite">次は{label}</strong>
    </button>
  );
}
