// Safari can pan the visual viewport above the keyboard without changing 100dvh.
// Keep the chat in that visible area. Let the browser scroll entry/survey forms
// and handle pinch zoom normally.
const mobile = matchMedia('(max-width: 700px), (pointer: coarse) and (max-width: 1024px)');
const viewport = window.visualViewport;
const root = document.documentElement;
const ui1 = root.dataset.ui === '1';
let frame = 0;

function fitChat() {
  frame = 0;
  if (!mobile.matches || !viewport || Math.abs(viewport.scale - 1) > 0.01) {
    root.style.removeProperty('--chat-height');
    root.style.removeProperty('--chat-top');
    return;
  }
  if (ui1 && document.querySelector('.suite-survey')) return;
  const list = document.querySelector('.message-list');
  const atEnd = list && list.scrollHeight - list.clientHeight - list.scrollTop < 36;
  // UI① uses an absolute shell. Its origin is the document, while the
  // fixed shells in UI② and UI③ are relative to the layout viewport.
  const top = viewport.offsetTop + (ui1 ? window.scrollY : 0);
  root.style.setProperty('--chat-top', Math.max(0, top) + 'px');
  root.style.setProperty('--chat-height', viewport.height + 'px');
  if (atEnd) list.scrollTo({ top: list.scrollHeight, behavior: 'instant' });
}

function scheduleFit() {
  if (!frame) frame = requestAnimationFrame(fitChat);
}

viewport?.addEventListener('resize', scheduleFit);
viewport?.addEventListener('scroll', scheduleFit);
window.addEventListener('resize', scheduleFit);
window.addEventListener('pageshow', scheduleFit);
if (ui1) {
  window.addEventListener('scroll', scheduleFit, {passive: true});
  // WebKit can finish panning after its last viewport event.
  let settled;
  function onFocusChange(event) {
    if (!mobile.matches || !event.target.matches('.composer textarea')) return;
    scheduleFit();
    clearTimeout(settled);
    settled = setTimeout(scheduleFit, 450);
  }
  document.addEventListener('focusin', onFocusChange);
  document.addEventListener('focusout', onFocusChange);
}
fitChat();
